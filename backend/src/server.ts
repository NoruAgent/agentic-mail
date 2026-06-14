import Fastify from 'fastify';
import cors from '@fastify/cors';
import websocket from '@fastify/websocket';
import fastifyStatic from '@fastify/static';
import path from 'node:path';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { config } from './config.js';
import { logger } from './utils/logger.js';
import { getDb, closeDb } from './db/connection.js';
import { runMigrations } from './db/migrations.js';
import { startImapPoller, stopImapPoller } from './services/imapPoller.js';
import { initWebSocketManager, getWebSocketManager } from './services/websocket.js';

// Route imports
import webhookRoutes from './routes/webhook.js';
import emailRoutes from './routes/emails.js';
import threadRoutes from './routes/threads.js';
import sendRoutes from './routes/send.js';
import ruleRoutes from './routes/rules.js';
import statsRoutes from './routes/stats.js';
import logRoutes from './routes/logs.js';
import configRoutes from './routes/config.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function main() {
  // Initialize DB and run migrations
  getDb();
  runMigrations();

  // Create Fastify app
  const app = Fastify({
    logger: {
      level: config.LOG_LEVEL,
      transport:
        process.env.NODE_ENV !== 'production'
          ? { target: 'pino-pretty', options: { colorize: true, translateTime: 'SYS:HH:MM:ss' } }
          : undefined,
    },
    bodyLimit: 10 * 1024 * 1024, // 10MB
  });

  // ─── Plugins ─────────────────────────────────────────────────────

  await app.register(cors, {
    origin: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  });

  await app.register(websocket);

  // Serve static frontend files (if built)
  const publicDir = path.resolve(__dirname, '../public');
  if (fs.existsSync(publicDir)) {
    await app.register(fastifyStatic, {
      root: publicDir,
      prefix: '/',
      decorateReply: false,
    });
  }

  // ─── WebSocket route ─────────────────────────────────────────────

  const wsManager = initWebSocketManager();

  app.get('/ws', { websocket: true }, (socket, _req) => {
    wsManager.addClient(socket);
  });

  // ─── API routes ──────────────────────────────────────────────────

  await app.register(webhookRoutes);
  await app.register(emailRoutes);
  await app.register(threadRoutes);
  await app.register(sendRoutes);
  await app.register(ruleRoutes);
  await app.register(statsRoutes);
  await app.register(logRoutes);
  await app.register(configRoutes);

  // ─── Health check ────────────────────────────────────────────────

  app.get('/api/health', async () => {
    return {
      status: 'ok',
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
      wsClients: getWebSocketManager()?.getClientCount() ?? 0,
    };
  });

  // ─── SPA fallback: serve index.html for non-API routes ───────────

  if (fs.existsSync(publicDir)) {
    app.setNotFoundHandler((request, reply) => {
      if (request.url.startsWith('/api/') || request.url.startsWith('/ws')) {
        return reply.status(404).send({ error: 'Not found' });
      }
      return reply.sendFile('index.html');
    });
  }

  // ─── Graceful shutdown ───────────────────────────────────────────

  const shutdown = async (signal: string) => {
    logger.info({ signal }, 'Shutting down…');

    stopImapPoller();
    await app.close();
    closeDb();

    logger.info('Shutdown complete');
    process.exit(0);
  };

  process.on('SIGTERM', () => shutdown('SIGTERM'));
  process.on('SIGINT', () => shutdown('SIGINT'));

  // ─── Start ───────────────────────────────────────────────────────

  try {
    await app.listen({ port: config.PORT, host: config.HOST });
    logger.info(`🚀 Agentic Mail backend running on http://${config.HOST}:${config.PORT}`);

    // Start IMAP poller
    startImapPoller();
  } catch (err) {
    logger.fatal(err, 'Failed to start server');
    process.exit(1);
  }
}

main();
