import type { FastifyInstance } from 'fastify';
import * as statsQueries from '../db/queries/stats.js';

export default async function statsRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/stats — full dashboard stats
  app.get('/api/stats', async (_request, reply) => {
    const stats = statsQueries.getOverview();
    return reply.send(stats);
  });
}
