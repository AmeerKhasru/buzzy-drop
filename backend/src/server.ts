import app from './app';
import { env } from './config/env';
import { initDb } from './db/initDb';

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

export default app;