import { config as loadEnv } from 'dotenv';
import { z } from 'zod';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
loadEnv({ path: path.resolve(__dirname, '../.env') });

const envSchema = z.object({
  PORT: z.coerce.number().default(8080),
  HOST: z.string().default('0.0.0.0'),
  DB_PATH: z.string().default(path.resolve(__dirname, '../data/agentic-mail.db')),

  // IMAP
  IMAP_HOST: z.string().default('imap.gmail.com'),
  IMAP_PORT: z.coerce.number().default(993),
  IMAP_USER: z.string().default(''),
  IMAP_PASSWORD: z.string().default(''),
  IMAP_TLS: z
    .string()
    .transform((v) => v === 'true')
    .default('true'),

  // Resend
  RESEND_API_KEY: z.string().default(''),
  EMAIL_FROM: z.string().default('noreply@resend.dev'),

  // AI Gateway
  AI_GATEWAY_URL: z.string().default('http://localhost:3000'),
  AI_ENABLED: z
    .string()
    .transform((v) => v === 'true')
    .default('true'),

  // Polling
  IMAP_POLL_INTERVAL: z.string().default('*/2 * * * *'), // cron: every 2 min

  // Logging
  LOG_LEVEL: z.enum(['fatal', 'error', 'warn', 'info', 'debug', 'trace']).default('info'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error('❌ Invalid environment variables:', parsed.error.flatten().fieldErrors);
  process.exit(1);
}

export const config = parsed.data;
export type AppConfig = z.infer<typeof envSchema>;
