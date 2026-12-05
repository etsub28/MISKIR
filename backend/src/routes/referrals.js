import { Router } from 'express';
import pool from '../db/pool.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const params = [];
    let whereSql = '';

    if (typeof req.query.category === 'string' && req.query.category.trim()) {
      params.push(req.query.category.trim());
      whereSql = 'WHERE category = $1';
    }

    const result = await pool.query(
      `SELECT id, name, category, description, contact_method, contact_value,
              languages, is_demo, is_placeholder, verified_at, created_at
       FROM referrals
       ${whereSql}
       ORDER BY is_demo DESC, category ASC, name ASC`,
      params
    );

    return res.json({ referrals: result.rows });
  } catch (err) {
    return next(err);
  }
});

export default router;
