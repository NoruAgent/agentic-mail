import { z } from 'zod';

// ─── Email list query ────────────────────────────────────────────────
export const emailListQuerySchema = z.object({
  limit: z.coerce.number().int().min(1).max(200).default(50),
  offset: z.coerce.number().int().min(0).default(0),
  category: z
    .enum(['inbox', 'work', 'personal', 'promotions', 'updates', 'notifications', 'spam', 'archived', 'sent', 'draft'])
    .optional(),
  status: z.enum(['unread', 'read', 'archived', 'deleted', 'starred']).optional(),
  priority: z.enum(['urgent', 'high', 'normal', 'low']).optional(),
  search: z.string().optional(),
  sort: z.enum(['asc', 'desc']).default('desc'),
});

// ─── Status update ───────────────────────────────────────────────────
export const statusUpdateSchema = z.object({
  status: z.enum(['unread', 'read', 'archived', 'deleted', 'starred']),
});

export const threadStatusUpdateSchema = z.object({
  status: z.enum(['active', 'archived', 'closed']),
});

// ─── Send email ──────────────────────────────────────────────────────
export const sendEmailSchema = z.object({
  to: z.string().email(),
  toName: z.string().optional(),
  from: z.string().email().optional(),
  fromName: z.string().optional(),
  subject: z.string().min(1).max(500),
  html: z.string().optional(),
  text: z.string().optional(),
  inReplyTo: z.string().optional(),
  references: z.string().optional(),
  threadId: z.string().uuid().optional(),
});

// ─── Webhook payload ─────────────────────────────────────────────────
export const webhookPayloadSchema = z.object({
  from: z.string().min(1),
  fromName: z.string().optional(),
  to: z.string().min(1),
  subject: z.string().default('(no subject)'),
  text: z.string().optional(),
  html: z.string().optional(),
  messageId: z.string().optional(),
  inReplyTo: z.string().optional(),
  references: z.string().optional(),
  date: z.string().optional(),
  headers: z.record(z.string()).optional(),
  attachments: z
    .array(
      z.object({
        filename: z.string(),
        contentType: z.string(),
        content: z.string(),
      }),
    )
    .optional(),
});

// ─── Rules ───────────────────────────────────────────────────────────
export const ruleConditionSchema = z.object({
  field: z.enum(['from', 'to', 'subject', 'body']),
  operator: z.enum(['contains', 'equals', 'starts_with', 'ends_with', 'regex']),
  value: z.string().min(1),
});

export const ruleActionSchema = z.object({
  type: z.enum(['set_category', 'set_priority', 'mark_read', 'archive', 'star', 'add_label']),
  value: z.string().min(1),
});

export const createRuleSchema = z.object({
  name: z.string().min(1).max(200),
  description: z.string().max(500).optional(),
  conditions: z.array(ruleConditionSchema).min(1),
  actions: z.array(ruleActionSchema).min(1),
  is_active: z.boolean().default(true),
  priority: z.number().int().min(0).max(100).default(0),
});

export const updateRuleSchema = createRuleSchema.partial();
