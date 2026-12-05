import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const uuidSchema = z.string().uuid();
const sha256Schema = z
  .string()
  .trim()
  .regex(/^[a-f0-9]{64}$/i, 'Must be a 64-character SHA-256 hex digest')
  .transform((v) => v.toLowerCase());

const evidenceCreateSchema = z.object({
  incident_id: z.string().uuid(),
  file_name: z.string().trim().min(1).max(255),
  mime_type: z.string().trim().min(1).max(100),
  byte_size: z.number().int().min(0).max(500 * 1024 * 1024),
  sha256_original: sha256Schema,
  sha256_redacted: sha256Schema.nullable().optional().default(null),
  has_redacted_copy: z.boolean().optional().default(false),
  redaction_count: z.number().int().min(0).max(10000).optional().default(0),
  captured_at: z.string().datetime({ offset: true }).nullable().optional().default(null),
  notes: z.string().trim().max(2000).optional().default(''),
});

const evidenceUpdateSchema = z
  .object({
    sha256_redacted: sha256Schema.nullable().optional(),
    has_redacted_copy: z.boolean().optional(),
    redaction_count: z.number().int().min(0).max(10000).optional(),
    captured_at: z.string().datetime({ offset: true }).nullable().optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

const EVIDENCE_COLUMNS = `
  e.id, e.owner_user_id, e.incident_id, e.file_name, e.mime_type,
  e.byte_size, e.sha256_original, e.sha256_redacted, e.has_redacted_copy,
  e.redaction_count, e.captured_at, e.notes, e.created_at
`;

function parseUuidOr404(value, res, label = 'Evidence item') {
  const parsed = uuidSchema.safeParse(value);
  if (!parsed.success) {
    res.status(404).json({ error: `${label} not found` });
    return null;
  }
  return parsed.data;
}

router.get('/', async (req, res, next) => {
  try {
    const params = [req.userId];
    let filterSql = '';

    if (req.query.incident_id !== undefined) {
      const incidentId = parseUuidOr404(req.query.incident_id, res, 'Incident');
      if (!incidentId) return undefined;
      params.push(incidentId);
      filterSql = 'AND e.incident_id = $2';
    }

    const result = await pool.query(
      `SELECT ${EVIDENCE_COLUMNS}
       FROM evidence_meta e
       INNER JOIN incidents i ON i.id = e.incident_id
       WHERE e.owner_user_id = $1
         AND i.owner_user_id = $1
         ${filterSql}
       ORDER BY e.created_at DESC`,
      params
    );
    return res.json({ evidence: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', validate(evidenceCreateSchema), async (req, res, next) => {
  try {
    const data = req.validated;

    const ownerCheck = await pool.query(
      'SELECT id FROM incidents WHERE id = $1 AND owner_user_id = $2',
      [data.incident_id, req.userId]
    );
    if (ownerCheck.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }

    const result = await pool.query(
      `INSERT INTO evidence_meta (
         owner_user_id, incident_id, file_name, mime_type, byte_size,
         sha256_original, sha256_redacted, has_redacted_copy,
         redaction_count, captured_at, notes
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING id, owner_user_id, incident_id, file_name, mime_type,
                 byte_size, sha256_original, sha256_redacted, has_redacted_copy,
                 redaction_count, captured_at, notes, created_at`,
      [
        req.userId,
        data.incident_id,
        data.file_name,
        data.mime_type,
        data.byte_size,
        data.sha256_original,
        data.sha256_redacted,
        data.has_redacted_copy,
        data.redaction_count,
        data.captured_at,
        data.notes,
      ]
    );

    return res.status(201).json({ evidence: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseUuidOr404(req.params.id, res);
    if (!id) return undefined;

    const result = await pool.query(
      `SELECT ${EVIDENCE_COLUMNS}
       FROM evidence_meta e
       INNER JOIN incidents i ON i.id = e.incident_id
       WHERE e.id = $1
         AND e.owner_user_id = $2
         AND i.owner_user_id = $2`,
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Evidence item not found' });
    }
    return res.json({ evidence: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', validate(evidenceUpdateSchema), async (req, res, next) => {
  try {
    const id = parseUuidOr404(req.params.id, res);
    if (!id) return undefined;

    const allowedFields = [
      'sha256_redacted',
      'has_redacted_copy',
      'redaction_count',
      'captured_at',
      'notes',
    ];
    const updates = [];
    const values = [];

    for (const field of allowedFields) {
      if (Object.hasOwn(req.validated, field)) {
        values.push(req.validated[field]);
        updates.push(`${field} = $${values.length}`);
      }
    }

    values.push(id, req.userId);
    const result = await pool.query(
      `UPDATE evidence_meta e
       SET ${updates.join(', ')}
       FROM incidents i
       WHERE e.incident_id = i.id
         AND e.id = $${values.length - 1}
         AND e.owner_user_id = $${values.length}
         AND i.owner_user_id = $${values.length}
       RETURNING ${EVIDENCE_COLUMNS}`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Evidence item not found' });
    }
    return res.json({ evidence: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseUuidOr404(req.params.id, res);
    if (!id) return undefined;

    const result = await pool.query(
      `DELETE FROM evidence_meta e
       USING incidents i
       WHERE e.incident_id = i.id
         AND e.id = $1
         AND e.owner_user_id = $2
         AND i.owner_user_id = $2
       RETURNING e.id`,
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Evidence item not found' });
    }
    return res.json({ ok: true, id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

export default router;
