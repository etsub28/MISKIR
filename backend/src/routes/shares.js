import { Router } from 'express';
import { z } from 'zod';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = Router();
router.use(requireAuth);

const uuidSchema = z.string().uuid();
const shareUpdateSchema = z
  .object({
    delivery_status: z
      .enum(['prepared', 'contact_opened', 'sent', 'officially_received'])
      .optional(),
    notes: z.string().trim().max(2000).optional(),
  })
  .refine((data) => Object.keys(data).length > 0, {
    message: 'At least one field is required',
  });

router.get('/', async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT s.id, s.report_id, s.referral_id, s.delivery_status,
              s.confirmed_by_user, s.notes, s.created_at, s.updated_at,
              r.title AS report_title,
              ref.name AS referral_name, ref.category AS referral_category,
              ref.is_demo, ref.is_placeholder, ref.verified_at
       FROM shares s
       INNER JOIN reports r ON r.id = s.report_id AND r.owner_user_id = $1
       INNER JOIN referrals ref ON ref.id = s.referral_id
       WHERE s.owner_user_id = $1
       ORDER BY s.updated_at DESC`,
      [req.userId]
    );
    return res.json({ shares: result.rows });
  } catch (err) {
    return next(err);
  }
});

router.patch('/:id', validate(shareUpdateSchema), async (req, res, next) => {
  try {
    const parsedId = uuidSchema.safeParse(req.params.id);
    if (!parsedId.success) {
      return res.status(404).json({ error: 'Share record not found' });
    }

    const updates = [];
    const values = [];
    if (Object.hasOwn(req.validated, 'delivery_status')) {
      values.push(req.validated.delivery_status);
      updates.push(`delivery_status = $${values.length}`);
    }
    if (Object.hasOwn(req.validated, 'notes')) {
      values.push(req.validated.notes);
      updates.push(`notes = $${values.length}`);
    }
    updates.push('updated_at = NOW()');
    values.push(parsedId.data, req.userId);

    const result = await pool.query(
      `UPDATE shares
       SET ${updates.join(', ')}
       WHERE id = $${values.length - 1} AND owner_user_id = $${values.length}
       RETURNING id, owner_user_id, report_id, referral_id,
                 delivery_status, confirmed_by_user, notes, created_at, updated_at`,
      values
    );

    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Share record not found' });
    }
    return res.json({ share: result.rows[0] });
  } catch (err) {
    return next(err);
  }
});

export default router;
