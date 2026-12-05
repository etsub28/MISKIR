import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import session from 'express-session';
import connectPgSimple from 'connect-pg-simple';
import pool from './db/pool.js';
import { requireAuth } from './middleware/requireAuth.js';
import authRouter, { deleteMe, getMe } from './routes/auth.js';
import incidentsRouter from './routes/incidents.js';
import evidenceRouter from './routes/evidence.js';
import reportsRouter from './routes/reports.js';
import referralsRouter from './routes/referrals.js';
import sharesRouter from './routes/shares.js';

const PgSession = connectPgSimple(session);
const isProd = process.env.NODE_ENV === 'production';

if (isProd && !process.env.SESSION_SECRET) {
  throw new Error('SESSION_SECRET environment variable is required in production');
}

const app = express();

if (isProd) {
  app.set('trust proxy', 1);
}

app.use(helmet());
app.use(
  cors({
    origin: (process.env.FRONTEND_ORIGIN || 'http://localhost:5173').replace(/\/+$/, ''),
    credentials: true,
  })
);
app.use(express.json({ limit: '64kb' }));

app.use((_req, res, next) => {
  res.setHeader('Cache-Control', 'no-store');
  res.setHeader('Pragma', 'no-cache');
  next();
});

app.use(
  session({
    store: new PgSession({
      pool,
      tableName: 'session',
    }),
    name: 'miskir.sid',
    secret: process.env.SESSION_SECRET || 'dev-insecure-change-me',
    resave: false,
    saveUninitialized: false,
    cookie: {
      httpOnly: true,
      sameSite: 'lax',
      secure: isProd,
      maxAge: 1000 * 60 * 60 * 12,
    },
  })
);

app.get('/api/health', (_req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRouter);
app.get('/api/me', requireAuth, getMe);
app.delete('/api/me', requireAuth, deleteMe);
app.use('/api/incidents', incidentsRouter);
app.use('/api/evidence', evidenceRouter);
app.use('/api/reports', reportsRouter);
app.use('/api/referrals', referralsRouter);
app.use('/api/shares', sharesRouter);

app.use('/api', (_req, res) => {
  res.status(404).json({ error: 'Not found' });
});

app.use((err, _req, res, _next) => {
  console.error('Unhandled API error:', err.message);
  res.status(500).json({ error: 'Internal server error' });
});

export default app;
