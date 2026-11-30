import { connectDB, disconnectDB } from '../config/db.js';
import { seedDatabase } from './seedData.js';

async function run() {
  const force = process.argv.includes('--force');
  try {
    await connectDB();
    const res = await seedDatabase({ force });
    console.log('Seed completed:', res);
  } catch (err) {
    console.error('Seed failed:', err);
    process.exitCode = 1;
  } finally {
    await disconnectDB();
  }
}

run();
