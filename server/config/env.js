import dotenv from 'dotenv';

dotenv.config();

const isTest = process.env.NODE_ENV === 'test' || Boolean(process.env.VITEST);

export const env = {
  port: Number(process.env.PORT) || 5000,
  nodeEnv: process.env.NODE_ENV || 'development',
  isTest,
  mongodbUri: process.env.MONGODB_URI || '',
  jwtSecret:
    process.env.JWT_SECRET ||
    (process.env.NODE_ENV === 'production'
      ? ''
      : 'omega-dev-only-jwt-secret-change-in-production-2026'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  corsOrigin: process.env.CORS_ORIGIN || 'http://localhost:5173',
};

if (env.nodeEnv === 'production' && !env.jwtSecret) {
  throw new Error('JWT_SECRET environment variable must be defined in production.');
}
