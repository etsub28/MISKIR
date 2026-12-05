import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const uuidSchema = z.string().uuid();

const reportCreateSchema = z.object({
  incident_id: z.string().uuid(),
  title: z.string().trim().min(1, 'Title is required').max(200),
  summary: z.string().trim().max(10000).optional().default(''),
  included_evidence_ids: z.array(z.string().uuid()).max(100).optional().default([]),
  redacted_only: z.boolean().optional().default(true),
  report_hash: z.string().trim().max(128).optional().default(''),
});

const shareCreateSchema = z.object({
  referral_id: z.string().uuid(),
  confirmed: z.literal(true, {
    errorMap: () => ({ message: 'Explicit user confirmation is required' }),
  }),
  notes: z.string().trim().max(2000).optional().default(''),
});

function parseUuidOr404(value, res, label = 'Report') {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) {
    res.status(404).json({ error: `${label} not found` });
    return null;
  }
  return parsed.data;
}

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT r.id, r.owner_user_id, r.incident_id, r.title, r.summary,
              r.included_evidence_ids, r.redacted_only, r.report_hash, r.created_at
       FROM reports r
       INNER JOIN incidents i ON i.id = r.incident_id
       WHERE r.owner_user_id = $1 AND i.owner_user_id = $1
       ORDER BY r.created_at DESC`,
      [req.userId]
    );
    return res.json({ reports: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', validate(reportCreateSchema), async (req, res, next) => {
  try {
    const data = req.validated;
    const uniqueEvidenceIds = [...new Set(data.included_evidence_ids)];

    const incidentRes = await pool.query(
      'SELECT id FROM incidents WHERE id = $1 AND owner_user_id = $2',
      [data.incident_id, req.userId]
    );
    if (incidentRes.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    if (uniqueEvidenceIds.length > 0) {
      const evRes = await pool.query(
        `SELECT e.id
         FROM evidence_meta e
         INNER JOIN incidents i ON i.id = e.incident_id
         WHERE e.id = ANY($1::uuid[])
           AND e.incident_id = $2
           AND e.owner_user_id = $3
           AND i.owner_user_id = $3`,
        [uniqueEvidenceIds, data.incident_id, req.userId]
      );
      if (evRes.rowCount !== uniqueEvidenceIds.length) {
        return res.status(404).json({ error: 'Evidence item not found' });
      }
    }

    const result = await pool.query(
      `INSERT INTO reports (
         owner_user_id, incident_id, title, summary,
         included_evidence_ids, redacted_only, report_hash
       )
       VALUES ($1, $2, $3, $4, $5::uuid[], $6, $7)
       RETURNING id, owner_user_id, incident_id, title, summary,
                 included_evidence_ids, redacted_only, report_hash, created_at`,
      [
        req.userId,
        data.incident_id,
        data.title,
        data.summary,
        uniqueEvidenceIds,
        data.redacted_only,
        data.report_hash,
      ]
    );

    return res.status(201).json({ report: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseUuidOr404(req.params.id, res);
    if (!id) return undefined;

    const reportRes = await pool.query(
      `SELECT r.id, r.owner_user_id, r.incident_id, r.title, r.summary,
              r.included_evidence_ids, r.redacted_only, r.report_hash, r.created_at
       FROM reports r
       INNER JOIN incidents i ON i.id = r.incident_id
       WHERE r.id = $1 AND r.owner_user_id = $2 AND i.owner_user_id = $2`,
      [id, req.userId]
    );
    if (reportRes.rowCount === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const sharesRes = await pool.query(
      `SELECT s.id, s.report_id, s.referral_id, s.delivery_status,
              s.confirmed_by_user, s.notes, s.created_at, s.updated_at,
              ref.name AS referral_name, ref.category AS referral_category,
              ref.contact_method, ref.contact_value, ref.is_demo,
              ref.is_placeholder, ref.verified_at
       FROM shares s
       INNER JOIN referrals ref ON ref.id = s.referral_id
       WHERE s.report_id = $1 AND s.owner_user_id = $2
       ORDER BY s.created_at DESC`,
      [id, req.userId]
    );

    return res.json({
      report: reportRes.rows[0],
      shares: sharesRes.rows,
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/:id/share', validate(shareCreateSchema), async (req, res, next) => {
  try {
    const reportId = parseUuidOr404(req.params.id, res);
    if (!reportId) return undefined;

    const { referral_id, confirmed, notes } = req.validated;

    const reportCheck = await pool.query(
      `SELECT r.id
       FROM reports r
       INNER JOIN incidents i ON i.id = r.incident_id
       WHERE r.id = $1 AND r.owner_user_id = $2 AND i.owner_user_id = $2`,
      [reportId, req.userId]
    );
    if (reportCheck.rowCount === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }

    const referralRes = await pool.query(
      `SELECT id, name, category, description, contact_method, contact_value,
              languages, is_demo, is_placeholder, verified_at
       FROM referrals
       WHERE id = $1`,
      [referral_id]
    );
    if (referralRes.rowCount === 0) {
      return res.status(404).json({ error: 'Referral not found' });
    }

    // Records local handoff intent only; never transmits anything externally.
    const shareRes = await pool.query(
      `INSERT INTO shares (
         owner_user_id, report_id, referral_id,
         delivery_status, confirmed_by_user, notes
       )
       VALUES ($1, $2, $3, 'contact_opened', $4, $5)
       RETURNING id, owner_user_id, report_id, referral_id,
                 delivery_status, confirmed_by_user, notes, created_at, updated_at`,
      [req.userId, reportId, referral_id, confirmed, notes]
    );

    return res.status(201).json({
      share: shareRes.rows[0],
      referral: referralRes.rows[0],
    });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseUuidOr404(req.params.id, res);
    if (!id) return undefined;

    const result = await pool.query(
      `DELETE FROM reports
       WHERE id = $1 AND owner_user_id = $2
       RETURNING id`,
      [id, req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Report not found' });
    }
    return res.json({ ok: true, id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

export default router;
