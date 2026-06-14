import type { FastifyInstance } from 'fastify';
import * as logQueries from '../db/queries/logs.js';

export default async function logRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/logs — list agent logs
  app.get('/api/logs', async (request, reply) => {
    const query = request.query as { limit?: string; offset?: string; emailId?: string; action?: string };

    const result = logQueries.listLogs({
      limit: query.limit ? parseInt(query.limit, 10) : 50,
      offset: query.offset ? parseInt(query.offset, 10) : 0,
      emailId: query.emailId,
      action: query.action,
    });

    return reply.send(result);
  });
}
