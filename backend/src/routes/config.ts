import type { FastifyInstance } from 'fastify';
import { getDb } from '../db/connection.js';

export default async function configRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/config — list all runtime config
  app.get('/api/config', async (_request, reply) => {
    const db = getDb();
    const rows = db.prepare('SELECT key, value, updated_at FROM config ORDER BY key').all() as Array<{
      key: string;
      value: string;
      updated_at: string;
    }>;

    const configMap: Record<string, string> = {};
    for (const row of rows) {
      configMap[row.key] = row.value;
    }

    return reply.send({ config: configMap });
  });

  // PUT /api/config — set runtime config values
  app.put('/api/config', async (request, reply) => {
    const body = request.body as Record<string, string>;
    const db = getDb();

    const stmt = db.prepare(
      `INSERT INTO config (key, value, updated_at) VALUES (@key, @value, datetime('now'))
       ON CONFLICT(key) DO UPDATE SET value = @value, updated_at = datetime('now')`,
    );

    const entries: Array<[string, string]> = Object.entries(body).filter(
      ([k, v]) => typeof k === 'string' && k.length > 0 && typeof v === 'string',
    );

    const setMany = db.transaction((items: Array<[string, string]>) => {
      for (const [key, value] of items) {
        stmt.run({ key, value });
      }
    });

    setMany(entries);

    return reply.send({ status: 'ok', updated: entries.length });
  });

  // GET /api/config/:key — get single config value
  app.get('/api/config/:key', async (request, reply) => {
    const { key } = request.params as { key: string };
    const db = getDb();
    const row = db.prepare('SELECT key, value, updated_at FROM config WHERE key = ?').get(key) as
      | { key: string; value: string; updated_at: string }
      | undefined;

    if (!row) {
      return reply.status(404).send({ error: 'Config key not found' });
    }

    return reply.send(row);
  });
}
