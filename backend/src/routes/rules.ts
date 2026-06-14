import type { FastifyInstance } from 'fastify';
import { v4 as uuid } from 'uuid';
import { createRuleSchema, updateRuleSchema } from '../utils/validator.js';
import * as ruleQueries from '../db/queries/rules.js';

export default async function ruleRoutes(app: FastifyInstance): Promise<void> {
  // GET /api/rules — list all rules
  app.get('/api/rules', async (_request, reply) => {
    const rules = ruleQueries.listRules();
    return reply.send({ rules });
  });

  // POST /api/rules — create rule
  app.post('/api/rules', async (request, reply) => {
    const parsed = createRuleSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    const rule = ruleQueries.insertRule(uuid(), parsed.data);
    return reply.status(201).send(rule);
  });

  // GET /api/rules/:id — get rule by ID
  app.get('/api/rules/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const rule = ruleQueries.getRuleById(id);

    if (!rule) {
      return reply.status(404).send({ error: 'Rule not found' });
    }

    return reply.send(rule);
  });

  // PUT /api/rules/:id — update rule
  app.put('/api/rules/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const parsed = updateRuleSchema.safeParse(request.body);

    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    const rule = ruleQueries.updateRule(id, parsed.data);
    if (!rule) {
      return reply.status(404).send({ error: 'Rule not found' });
    }

    return reply.send(rule);
  });

  // DELETE /api/rules/:id — delete rule
  app.delete('/api/rules/:id', async (request, reply) => {
    const { id } = request.params as { id: string };
    const deleted = ruleQueries.deleteRule(id);

    if (!deleted) {
      return reply.status(404).send({ error: 'Rule not found' });
    }

    return reply.send({ status: 'ok' });
  });

  // POST /api/rules/:id/test — test rule against sample data
  app.post('/api/rules/:id/test', async (request, reply) => {
    const { id } = request.params as { id: string };
    const rule = ruleQueries.getRuleById(id);

    if (!rule) {
      return reply.status(404).send({ error: 'Rule not found' });
    }

    const body = request.body as { from?: string; to?: string; subject?: string; body?: string };

    const matches = ruleQueries.matchRules({
      from_address: body.from ?? 'test@example.com',
      to_address: body.to ?? 'me@example.com',
      subject: body.subject ?? 'Test Subject',
      body_text: body.body ?? null,
    });

    const thisMatch = matches.find((m) => m.rule.id === id);

    return reply.send({
      matched: !!thisMatch,
      actions: thisMatch?.actions ?? [],
      rule: {
        ...rule,
        conditions_json: rule.conditions_json,
        actions_json: rule.actions_json,
      },
    });
  });
}
