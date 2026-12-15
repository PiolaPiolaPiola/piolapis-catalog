import { z } from 'zod';
import dotenv from 'dotenv';

dotenv.config();

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3000),
  DATABASE_URL: z.string().url('Invalid database URL'),
  // true enables TLS with the Amazon RDS CA (required on AWS, off for local Docker PostgreSQL)
  DATABASE_SSL: z.enum(['true', 'false']).default('false'),
  FRONTEND_URL: z.string().url('Invalid frontend URL').default('http://localhost:5173'),
  // Connections per process. Lambda runs one request at a time, so it needs very few.
  DB_POOL_MAX: z.coerce.number().int().positive().default(10),
  LOG_LEVEL: z.enum(['debug', 'info', 'warn', 'error']).default('info'),
  AWS_REGION: z.string().default('us-east-2'),
  BEDROCK_MODEL_ID: z.string().default('us.amazon.nova-lite-v1:0'),
  AI_DAILY_LIMIT: z.coerce.number().int().positive().default(150),
});

export type Env = z.infer<typeof envSchema>;

let env: Env | null = null;

export function getEnv(): Env {
  if (!env) {
    try {
      env = envSchema.parse(process.env);
    } catch (error) {
      if (error instanceof z.ZodError) {
        console.error('❌ Environment validation failed:');
        error.errors.forEach((err) => {
          console.error(`  ${err.path.join('.')}: ${err.message}`);
        });
      }
      process.exit(1);
    }
  }
  return env;
}
