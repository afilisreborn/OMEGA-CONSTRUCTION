import app from './app.js';
import { env } from './config/env.js';
import { connectDB, isUsingMemoryServer } from './config/db.js';
import { seedDatabase } from './seed/seedData.js';

async function startServer() {
  try {
    await connectDB();

    if (isUsingMemoryServer() || env.nodeEnv === 'development') {
      const result = await seedDatabase({ force: false });
      if (!result.skipped) {
        console.log('[Seed] Database automatically seeded with demonstration data.');
      }
    }

    app.listen(env.port, () => {
      console.log(`[Server] Omega Construction API running on http://localhost:${env.port}`);
    });
  } catch (err) {
    console.error('[Server] Failed to start:', err);
    process.exit(1);
  }
}

startServer();
