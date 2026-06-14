import { v4 as uuid } from 'uuid';
import * as threadQueries from '../db/queries/threads.js';
import * as emailQueries from '../db/queries/emails.js';
import { childLogger } from '../utils/logger.js';
import type { Thread, Email } from '../types/index.js';

const log = childLogger('threader');

/**
 * Normalize a subject for thread matching.
 * Strips Re:, Fwd:, Fw:, etc. prefixes and trims whitespace.
 */
export function normalizeSubject(subject: string): string {
  return subject
    .replace(/^(re|fw|fwd|aw|wg)\s*:\s*/gi, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Find or create a thread for an email.
 * Strategy:
 *   1. Check In-Reply-To header → find existing email with that message_id → use its thread
 *   2. Check References header → find existing email with any referenced message_id → use its thread
 *   3. Match by normalized subject → use existing thread
 *   4. Create a new thread
 */
export function assignThread(email: {
  id: string;
  message_id: string;
  subject: string;
  from_address: string;
  to_address: string;
  in_reply_to: string | null;
  references: string | null;
  snippet: string | null;
  received_at: string;
  category: string;
  priority: string;
}): Thread {
  // Strategy 1: In-Reply-To
  if (email.in_reply_to) {
    const parent = emailQueries.getEmailByMessageId(email.in_reply_to);
    if (parent?.thread_id) {
      const thread = threadQueries.getThreadById(parent.thread_id);
      if (thread) {
        emailQueries.updateEmailThread(email.id, thread.id);
        threadQueries.updateThreadMeta(thread.id);
        log.debug({ threadId: thread.id, emailId: email.id }, 'Matched by In-Reply-To');
        return thread;
      }
    }
  }

  // Strategy 2: References header
  if (email.references) {
    const refIds = email.references.split(/\s+/).filter(Boolean);
    for (const refId of refIds) {
      const refEmail = emailQueries.getEmailByMessageId(refId);
      if (refEmail?.thread_id) {
        const thread = threadQueries.getThreadById(refEmail.thread_id);
        if (thread) {
          emailQueries.updateEmailThread(email.id, thread.id);
          threadQueries.updateThreadMeta(thread.id);
          log.debug({ threadId: thread.id, emailId: email.id }, 'Matched by References');
          return thread;
        }
      }
    }
  }

  // Strategy 3: Subject match
  const normalized = normalizeSubject(email.subject);
  if (normalized.length > 3) {
    const existing = threadQueries.findByNormalizedSubject(email.subject);
    if (existing) {
      emailQueries.updateEmailThread(email.id, existing.id);
      threadQueries.updateThreadMeta(existing.id);
      log.debug({ threadId: existing.id, emailId: email.id }, 'Matched by subject');
      return existing;
    }
  }

  // Strategy 4: Create new thread
  const threadId = uuid();
  const participants = [email.from_address, email.to_address];

  const thread = threadQueries.insertThread({
    id: threadId,
    subject: email.subject,
    snippet: email.snippet,
    email_count: 1,
    last_activity_at: email.received_at,
    status: 'active',
    category: email.category as Thread['category'],
    priority: email.priority as Thread['priority'],
    participants: JSON.stringify([...new Set(participants)]),
  });

  emailQueries.updateEmailThread(email.id, threadId);
  log.debug({ threadId, emailId: email.id }, 'Created new thread');

  return thread;
}
