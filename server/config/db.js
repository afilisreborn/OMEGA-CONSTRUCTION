import mongoose from 'mongoose';
import { env } from './env.js';

let cached = globalThis.__omegaMongoose;
if (!cached) {
  cached = globalThis.__omegaMongoose = { conn: null, promise: null, memoryServer: null };
}

export async function connectDB() {
  if (cached.conn && mongoose.connection.readyState === 1) {
    return cached.conn;
  }

  if (!cached.promise) {
    cached.promise = (async () => {
      let uri = env.mongodbUri;

      if (!uri && env.nodeEnv !== 'production') {
        const { MongoMemoryServer } = await import('mongodb-memory-server');
        cached.memoryServer = await MongoMemoryServer.create();
        uri = cached.memoryServer.getUri();
        if (!env.isTest) {
          console.log('[DB] MONGODB_URI not set — started in-memory MongoDB for local development.');
        }
      }

      if (!uri) {
        throw new Error('MONGODB_URI is required in production.');
      }

      mongoose.set('strictQuery', true);
      return mongoose.connect(uri, {
        dbName: 'omega_construction',
        serverSelectionTimeoutMS: 10000,
      });
    })();
  }

  try {
    cached.conn = await cached.promise;
    return cached.conn;
  } catch (err) {
    cached.promise = null;
    throw err;
  }
}

export async function disconnectDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.disconnect();
  }
  if (cached.memoryServer) {
    await cached.memoryServer.stop();
    cached.memoryServer = null;
  }
  cached.conn = null;
  cached.promise = null;
}

export function isUsingMemoryServer() {
  return Boolean(cached.memoryServer);
}
