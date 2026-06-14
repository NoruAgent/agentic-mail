import type { FastifyInstance } from 'fastify';
import { sendEmailSchema } from '../utils/validator.js';
import { sendEmail } from '../services/resend.js';

export default async function sendRoutes(app: FastifyInstance): Promise<void> {
  // POST /api/send — send email via Resend
  app.post('/api/send', async (request, reply) => {
    const parsed = sendEmailSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    try {
      const result = await sendEmail(parsed.data);
      return reply.status(201).send(result);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to send email';
      return reply.status(500).send({ error: message });
    }
  });
}
