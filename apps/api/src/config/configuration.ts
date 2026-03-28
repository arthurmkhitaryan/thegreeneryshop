export default () => ({
  port: parseInt(process.env.PORT ?? '4000', 10),
  mongodbUri: (process.env.MONGODB_URI ?? 'mongodb://localhost:27017/plant-shop').trim(),
  frontendUrl: process.env.FRONTEND_URL ?? 'http://localhost:3000',
  jwt: {
    accessSecret: process.env.JWT_ACCESS_SECRET ?? 'dev-only-access-secret-min-16',
    refreshSecret: process.env.JWT_REFRESH_SECRET ?? 'dev-only-refresh-secret-min-16',
    /** Seconds (avoids `ms` StringValue typing issues with @nestjs/jwt). */
    accessTtlSec: parseInt(process.env.JWT_ACCESS_TTL_SEC ?? '900', 10),
    refreshTtlSec: parseInt(process.env.JWT_REFRESH_TTL_SEC ?? String(7 * 24 * 60 * 60), 10),
  },
  uploadDir: process.env.UPLOAD_DIR ?? 'uploads',
});
