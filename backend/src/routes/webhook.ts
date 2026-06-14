import type { FastifyInstance } from 'fastify';
import { v4 as uuid } from 'uuid';
import { webhookPayloadSchema } from '../utils/validator.js';
import { parseRawEmail } from '../services/emailParser.js';
import { classifyEmail } from '../services/ai.js';
import { assignThread } from '../services/threader.js';
import * as emailQueries from '../db/queries/emails.js';
import * as logQueries from '../db/queries/logs.js';
import * as ruleQueries from '../db/queries/rules.js';
import { getWebSocketManager } from '../services/websocket.js';
import type { Email } from '../types/index.js';

export default async function webhookRoutes(app: FastifyInstance): Promise<void> {
  // POST /api/webhook — receive email from external source (Cloudflare Worker, etc.)
  app.post('/api/webhook', async (request, reply) => {
    const parsed = webhookPayloadSchema.safeParse(request.body);
    if (!parsed.success) {
      return reply.status(400).send({ error: 'Invalid payload', details: parsed.error.flatten() });
    }

    const body = parsed.data;

    // Check duplicate
    if (body.messageId && emailQueries.getEmailByMessageId(body.messageId)) {
      return reply.status(200).send({ status: 'duplicate', message: 'Email already processed' });
    }

    const emailId = uuid();
    const messageId = body.messageId ?? `<${emailId}@agentic-mail>`;

    // AI classification
    const classification = await classifyEmail({
      from_address: body.from,
      to_address: body.to,
      subject: body.subject,
      body_text: body.text ?? null,
    });

    // Apply rules
    const ruleMatches = ruleQueries.matchRules({
      from_address: body.from,
      to_address: body.to,
      subject: body.subject,
      body_text: body.text ?? null,
    });

    let finalCategory = classification.category;
    let finalPriority = classification.priority;

    for (const match of ruleMatches) {
      ruleQueries.incrementMatchCount(match.rule.id);
      for (const action of match.actions) {
        if (action.type === 'set_category') finalCategory = action.value as Email['category'];
        if (action.type === 'set_priority') finalPriority = action.value as Email['priority'];
      }
    }

    const snippet = (body.text ?? body.html ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 200);

    const email = emailQueries.insertEmail({
      id: emailId,
      message_id: messageId,
      thread_id: null,
      from_address: body.from,
      from_name: body.fromName ?? null,
      to_address: body.to,
      subject: body.subject,
      body_text: body.text ?? null,
      body_html: body.html ?? null,
      snippet,
      received_at: body.date ?? new Date().toISOString(),
      is_read: false,
      is_starred: false,
      category: finalCategory,
      priority: finalPriority,
      status: 'unread',
      has_attachments: (body.attachments?.length ?? 0) > 0,
      attachments_json: body.attachments ? JSON.stringify(body.attachments) : null,
      headers_json: body.headers ? JSON.stringify(body.headers) : null,
      raw_source: null,
    });

    // Assign thread
    assignThread({
      id: emailId,
      message_id: messageId,
      subject: body.subject,
      from_address: body.from,
      to_address: body.to,
      in_reply_to: body.inReplyTo ?? null,
      references: body.references ?? null,
      snippet,
      received_at: body.date ?? new Date().toISOString(),
      category: finalCategory,
      priority: finalPriority,
    });

    // Log
    logQueries.insertLog({
      id: uuid(),
      email_id: emailId,
      action: 'webhook_receive',
      details: JSON.stringify({ classification, rulesMatched: ruleMatches.length }),
      ai_model: 'hermes-3',
      ai_prompt: null,
      ai_response: JSON.stringify(classification),
      duration_ms: null,
      success: true,
    });

    // Broadcast
    const ws = getWebSocketManager();
    if (ws) {
      ws.broadcast({ type: 'new_email', payload: email });
    }

    return reply.status(201).send({ status: 'ok', emailId, category: finalCategory, priority: finalPriority });
  });
}
