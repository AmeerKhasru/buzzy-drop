import express from 'express';
import app from './app';
import { env } from './config/env';
import { initDb } from './db/initDb';

// Local development: ager moto-i
if (process.env.NODE_ENV !== 'production') {
  initDb()
    .then(() => {
      app.listen(env.PORT, () => {
        console.log(`BuzzyDrop API running on http://localhost:${env.PORT}`);
      });
    })
    .catch((error) => {
      console.error('Local DB init failed:', error);
    });
}

// Vercel: prothom request e ekbar table init, tarpor request app e jabe
let ready: Promise<void> | null = null;
const handler = express();

handler.use(async (_req, res, next) => {
  try {
    ready ??= initDb();
    await ready;
    next();
  } catch (error) {
    ready = null;
    console.error('DB init failed:', error);
    res.status(500).json({ success: false, message: 'Database init failed' });
  }
});

handler.use(app);

export default handler;