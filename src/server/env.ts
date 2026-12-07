import { z } from 'zod';

const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  DATABASE_URL: z
    .string()
    .min(1, 'DATABASE_URL is required')
    .refine((val) => val.startsWith('mysql://'), {
      message: 'DATABASE_URL must be a valid mysql:// connection string',
    }),
  SHADOW_DATABASE_URL: z
    .string()
    .refine((val) => val.startsWith('mysql://'), {
      message: 'SHADOW_DATABASE_URL must be a valid mysql:// connection string',
    })
    .optional(),
  MYSQL_ROOT_PASSWORD: z.string().min(1).optional(),
  MYSQL_PASSWORD: z.string().min(1).optional(),
  DEMO_PASSWORD: z.string().min(6).optional(),
  DEMO_MODE: z
    .enum(['true', 'false'])
    .default('false')
    .transform((v) => v === 'true'),
});

export type Env = z.infer<typeof envSchema>;

function validateEnv(): Env {
  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const formatted = parsed.error.issues
      .map((issue) => `  - ${issue.path.join('.') || 'env'}: ${issue.message}`)
      .join('\n');
    throw new Error(`Invalid environment variables:\n${formatted}`);
  }

  return parsed.data;
}

export const env = validateEnv();

