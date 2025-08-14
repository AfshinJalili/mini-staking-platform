import * as Joi from 'joi';

export const configValidationSchema = Joi.object({
  DATABASE_URL: Joi.string().uri().required().description('PostgreSQL database connection URL'),
  JWT_SECRET: Joi.string().min(32).required().description('JWT secret key (minimum 32 characters)'),
  ADMIN_EMAIL: Joi.string().email().required().description('Default admin email address'),
  ADMIN_PASSWORD: Joi.string().min(6).required().description('Default admin password (minimum 6 characters)'),
  PORT: Joi.number().port().default(3000).description('Application port'),
  NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
});
