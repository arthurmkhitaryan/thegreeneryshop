import * as Joi from 'joi';

/** Defaults allow local `pnpm start:dev` without a hand-written .env; set real secrets in production. */
export const envValidationSchema = Joi.object({
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
  PORT: Joi.number().default(4000),
  MONGODB_URI: Joi.string().default('mongodb://127.0.0.1:27017/plant-shop'),
  FRONTEND_URL: Joi.string().default('http://localhost:3000'),
  JWT_ACCESS_SECRET: Joi.string().min(16).default('dev-only-access-secret-min-16'),
  JWT_REFRESH_SECRET: Joi.string().min(16).default('dev-only-refresh-secret-min-16'),
  JWT_ACCESS_TTL_SEC: Joi.number().default(900),
  JWT_REFRESH_TTL_SEC: Joi.number().default(604800),
  UPLOAD_DIR: Joi.string().default('uploads'),
});
