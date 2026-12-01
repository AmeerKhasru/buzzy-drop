import app from './app';
import { env } from './config/env';
import { initDb } from './db/initDb';

const startServer = async (): Promise<void> => {
  try {
    await initDb();
    app.listen(env.PORT, () => {
      console.log(`BuzzyDrop API running on http://localhost:${env.PORT}`);
    });
  } catch (error) {
    console.error('Startup failed:', error);
    process.exit(1);
  }
};

startServer();