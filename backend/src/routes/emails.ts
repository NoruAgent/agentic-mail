import type { FastifyInstance } from 'fastify';
import { emailListQuerySchema, statusUpdateSchema } from '../utils/validator.js';
import * as emailQueries from '../db/queries/emails.js';
import * as threadQueries from '../db/queries/threads.js';

export default async function emailRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/emails — list with filters
  app.get('/api/emails', async (request, reply) => {
    const parsed = emailListQuerySchema.safeParse(request.query);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid query', details: parsed.error.flatten() });
    }

    const result = emailQueries.listEmails(parsed.data);
    return reply.send(result);
  });

  // GET /api/emails/:id — get single email
  app.get('/api/emails/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const email = emailQueries.getEmailById(id);

    if (!email) {
      return reply.status(404).send({ error: 'Email not found' });
    }

    return reply.send(email);
  });

  // GET /api/emails/:id/thread — get thread for email
  app.get('/api/emails/:id/thread', async (request, reply) => {
    const { id } = request.params as { id: string };
    const email = emailQueries.getEmailById(id);

    if (!email) {
      return reply.status(404).send({ error: 'Email not found' });
    }

    if (!email.thread_id) {
      return reply.send({ thread: null, emails: [email] });
    }

    const thread = threadQueries.getThreadById(email.thread_id);
    const threadEmails = threadQueries.getThreadEmails(email.thread_id);

    return reply.send({ thread, emails: threadEmails });
  });

  // PUT /api/emails/:id/status — update email status
  app.put('/api/emails/:id/status', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = statusUpdateSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid body', details: parsed.error.flatten() });
    }

    const email = emailQueries.updateEmailStatus(id, parsed.data.status);
    if (!email) {
      return reply.status(404).send({ error: 'Email not found' });
    }

    return reply.send(email);
  });

  // DELETE /api/emails/:id — delete email
  app.delete('/api/emails/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = emailQueries.deleteEmail(id);

    if (!deleted) {
      return reply.status(404).send({ error: 'Email not found' });
    }

    return reply.send({ status: 'ok' });
  });
}
