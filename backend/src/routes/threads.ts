import type { FastifyInstance } from 'fastify';
import { threadStatusUpdateSchema } from '../utils/validator.js';
import * as threadQueries from '../db/queries/threads.js';

export default async function threadRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/threads — list threads
  app.get('/api/threads', async (request, reply) => {
    const query = request.query as { limit?: string; offset?: string; status?: string };

    const result = threadQueries.listThreads({
      limit: query.limit ? parseInt(query.limit, 10) : 50,
      offset: query.offset ? parseInt(query.offset, 10) : 0,
      status: query.status,
    });

    return reply.send(result);
  });

  // GET /api/threads/:id — get single thread with its emails
  app.get('/api/threads/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const thread = threadQueries.getThreadById(id);

    if (!thread) {
      return reply.status(404).send({ error: 'Thread not found' });
    }

    const emails = threadQueries.getThreadEmails(id);
    return reply.send({ thread, emails });
  });

  // PUT /api/threads/:id/status — update thread status
  app.put('/api/threads/:id/status', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = threadStatusUpdateSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid body', details: parsed.error.flatten() });
    }

    const thread = threadQueries.updateThreadStatus(id, parsed.data.status);
    if (!thread) {
      return reply.status(404).send({ error: 'Thread not found' });
    }

    return reply.send(thread);
  });
}
