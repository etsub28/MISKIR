import { Router } from 'express';
import argon2 from 'argon2';
import rateLimit from 'express-rate-limit';
import { z } from 'zod';
import pool from '../db/pool.js';
import { requireAuth } from '../middleware/requireAuth.js';
import { validate } from '../middleware/validate.js';

const router = Router();

const authSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(3, 'Username or email must be at least 3 characters')
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters')
    .max(200),
});

const loginSchema = z.object({
  identifier: z
    .string()
    .trim()
    .min(1)
    .max(254)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(1).max(200),
});

const registerLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 20,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many requests, please try again later' },
});

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { error: 'Too many login attempts, please try again later' },
});

function regenerateSession(req) {
  return new Promise((resolve, reject) => {
    req.session.regenerate((err) => {
      if (err) reject(err);
      else resolve();
    });
  });
}

router.post('/register', registerLimiter, validate(authSchema), async (req, res, next) => {
  try {
    const { identifier, password } = req.validated;
    const passwordHash = await argon2.hash(password, { type: argon2.argon2id });

    let user;
    try {
      const result = await pool.query(
        `INSERT INTO users (identifier, password_hash)
         VALUES ($1, $2)
         RETURNING id, identifier, created_at`,
        [identifier, passwordHash]
      );
      user = result.rows[0];
    } catch {
      return res.status(400).json({ error: 'Could not create account' });
    }

    await regenerateSession(req);
    req.session.userId = user.id;

    return res.status(201).json({ user });
  } catch (err) {
    return next(err);
  }
});

router.post('/login', loginLimiter, async (req, res, next) => {
  try {
    const parsed = loginSchema.safeParse(req.body);
    if (!parsed.success) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const { identifier, password } = parsed.data;
    const result = await pool.query(
      `SELECT id, identifier, password_hash, created_at
       FROM users
       WHERE identifier = $1`,
      [identifier]
    );

    const row = result.rows[0];
    if (!row) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const valid = await argon2.verify(row.password_hash, password);
    if (!valid) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    await regenerateSession(req);
    req.session.userId = row.id;

    return res.json({
      user: {
        id: row.id,
        identifier: row.identifier,
        created_at: row.created_at,
      },
    });
  } catch (err) {
    return next(err);
  }
});

router.post('/logout', (req, res, next) => {
  if (!req.session) {
    res.clearCookie('miskir.sid');
    return res.json({ ok: true });
  }

  return req.session.destroy((err) => {
    if (err) return next(err);
    res.clearCookie('miskir.sid');
    return res.json({ ok: true });
  });
});

export async function getMe(req, res, next) {
  try {
    const result = await pool.query(
      `SELECT id, identifier, created_at
       FROM users
       WHERE id = $1`,
      [req.userId]
    );
    const user = result.rows[0];
    if (!user) {
      return res.status(401).json({ error: 'Authentication required' });
    }
    return res.json({ user });
  } catch (err) {
    return next(err);
  }
}

router.get('/me', requireAuth, getMe);

export async function deleteMe(req, res, next) {
  try {
    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [req.userId]
    );
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Account not found' });
    }

    if (!req.session) {
      res.clearCookie('miskir.sid');
      return res.json({ ok: true });
    }

    return req.session.destroy((err) => {
      if (err) return next(err);
      res.clearCookie('miskir.sid');
      return res.json({ ok: true });
    });
  } catch (err) {
    return next(err);
  }
}

router.delete('/me', requireAuth, deleteMe);

export default router;
