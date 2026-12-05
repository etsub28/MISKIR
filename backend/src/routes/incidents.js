import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const uuidSchema = z.string().uuid();

const incidentCreateSchema = z.object({
  title: z
    .string()
    .trim()
    .max(200)
    .optional()
    .transform((v) => (v && v.length > 0 ? v : 'Untitled draft')),
  platform: z.string().trim().max(100).optional().default(''),
  occurred_at: z.string().datetime({ offset: true }).nullable().optional().default(null),
  incident_type: z.string().trim().max(80).optional().default('other'),
  description: z.string().trim().max(10000).optional().default(''),
  perpetrator_handle: z.string().trim().max(200).optional().default(''),
  impact_notes: z.string().trim().max(5000).optional().default(''),
});

const incidentUpdateSchema = incidentCreateSchema
  .partial()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

const INCIDENT_COLUMNS = `
  id, owner_user_id, title, platform, occurred_at, incident_type,
  description, perpetrator_handle, impact_notes, created_at, updated_at
`;

const UPDATABLE_FIELDS = [
  'title',
  'platform',
  'occurred_at',
  'incident_type',
  'description',
  'perpetrator_handle',
  'impact_notes',
];

function parseIdOr404(req, res) {
  const parsed = uuidSchema.safeParse(req.params.id);
  if (!parsed.success) {
    res.status(404).json({ error: 'Incident not found' });
    return null;
  }
  return parsed.data;
}

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT ${INCIDENT_COLUMNS}
       FROM incidents
       WHERE owner_user_id = $1
       ORDER BY occurred_at DESC NULLS LAST, created_at DESC`,
      [req.userId]
    );
    return res.json({ incidents: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.post('/', validate(incidentCreateSchema), async (req, res, next) => {
  try {
    const {
      title,
      platform,
      occurred_at,
      incident_type,
      description,
      perpetrator_handle,
      impact_notes,
    } = req.validated;

    const result = await pool.query(
      `INSERT INTO incidents (
         owner_user_id, title, platform, occurred_at, incident_type,
         description, perpetrator_handle, impact_notes
       )
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING ${INCIDENT_COLUMNS}`,
      [
        req.userId,
        title,
        platform,
        occurred_at,
        incident_type,
        description,
        perpetrator_handle,
        impact_notes,
      ]
    );

    return res.status(201).json({ incident: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const id = parseIdOr404(req, res);
    if (!id) return undefined;

    const result = await pool.query(
      `SELECT ${INCIDENT_COLUMNS}
       FROM incidents
       WHERE id = $1 AND owner_user_id = $2`,
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    return res.json({ incident: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', validate(incidentUpdateSchema), async (req, res, next) => {
  try {
    const id = parseIdOr404(req, res);
    if (!id) return undefined;

    const updates = [];
    const values = [];
    for (const field of UPDATABLE_FIELDS) {
      if (Object.hasOwn(req.validated, field)) {
        values.push(req.validated[field]);
        updates.push(`${field} = $${values.length}`);
      }
    }

    updates.push('updated_at = NOW()');
    values.push(id, req.userId);

    const result = await pool.query(
      `UPDATE incidents
       SET ${updates.join(', ')}
       WHERE id = $${values.length - 1} AND owner_user_id = $${values.length}
       RETURNING ${INCIDENT_COLUMNS}`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    return res.json({ incident: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const id = parseIdOr404(req, res);
    if (!id) return undefined;

    const result = await pool.query(
      `DELETE FROM incidents
       WHERE id = $1 AND owner_user_id = $2
       RETURNING id`,
      [id, req.userId]
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Incident not found' });
    }
    return res.json({ ok: true, id: result.rows[0].id });
  } catch (err) {
    return next(err);
  }
});

export default router;
