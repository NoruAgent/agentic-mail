import { ImapFlow } from 'imapflow';
import { v4 as uuid } from 'uuid';
import cron from 'node-cron';
import { config } from '../config.js';
import { childLogger } from '../utils/logger.js';
import { parseRawEmail } from './emailParser.js';
import { classifyEmail } from './ai.js';
import { assignThread } from './threader.js';
import * as emailQueries from '../db/queries/emails.js';
import * as logQueries from '../db/queries/logs.js';
import * as ruleQueries from '../db/queries/rules.js';
import { getWebSocketManager } from './websocket.js';
import type { Email } from '../types/index.js';

const log = childLogger('imap');

let client: ImapFlow | null = null;
let cronTask: cron.ScheduledTask | null = null;
let isRunning = false;

export function startImapPoller(): void {
  if (!config.IMAP_USER || !config.IMAP_PASSWORD) {
    log.warn('IMAP credentials not configured, poller disabled');
    return;
  }

  log.info({ host: config.IMAP_HOST, user: config.IMAP_USER, interval: config.IMAP_POLL_INTERVAL }, 'Starting IMAP poller');

  // Run immediately, then on schedule
  poll();

  cronTask = cron.schedule(config.IMAP_POLL_INTERVAL, () => {
    poll();
  });
}

export function stopImapPoller(): void {
  if (cronTask) {
    cronTask.stop();
    cronTask = null;
  }
  if (client) {
    void client.close();
    client = null;
  }
  log.info('IMAP poller stopped');
}

async function poll(): Promise<void> {
  if (isRunning) {
    log.debug('Poll already in progress, skipping');
    return;
  }

  isRunning = true;
  const startTime = Date.now();

  try {
    if (!client) {
      client = new ImapFlow({
        host: config.IMAP_HOST,
        port: config.IMAP_PORT,
        secure: config.IMAP_TLS,
        auth: { user: config.IMAP_USER, pass: config.IMAP_PASSWORD },
        logger: false,
        tls: { rejectUnauthorized: false },
        proxy: 'socks5://0.0.0.0:1080',
      });
    }

    if (!client.authenticated) {
      await client.connect();
      log.info('IMAP connected');
    }

    const lock = await client.getMailboxLock('INBOX');
    try {
      // Search for unseen messages
      const uids = await client.search({ seen: false }, { uid: true });
      if (!uids || uids.length === 0) {
        log.debug('No new emails');
        return;
      }

      log.info({ count: uids.length }, 'Found new emails');

      for (const uid of uids) {
        try {
          await processEmail(uid);
        } catch (err) {
          log.error({ uid, err }, 'Failed to process email');
        }
      }
    } finally {
      lock.release();
    }
  } catch (err) {
    log.error({ err }, 'IMAP poll failed');
    // Reset client for reconnection
    if (client) {
      void client.close();
      client = null;
    }
  } finally {
    isRunning = false;
    const duration = Date.now() - startTime;
    log.debug({ duration }, 'Poll completed');
  }
}

async function processEmail(uid: number): Promise<void> {
  if (!client) return;

  const message = await client.fetchOne(uid, { source: true, uid: true }, { uid: true });
  if (!message || message === false || !message.source) return;

  const rawSource = message.source.toString();
  const parsed = await parseRawEmail(rawSource);

  // Check for duplicate
  if (emailQueries.getEmailByMessageId(parsed.messageId)) {
    log.debug({ messageId: parsed.messageId }, 'Duplicate email, skipping');
    return;
  }

  const emailId = uuid();

  // AI classification
  const classification = await classifyEmail({
    from_address: parsed.from,
    to_address: parsed.to,
    subject: parsed.subject,
    body_text: parsed.text,
  });

  // Apply rules
  const ruleMatches = ruleQueries.matchRules({
    from_address: parsed.from,
    to_address: parsed.to,
    subject: parsed.subject,
    body_text: parsed.text,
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

  // Insert email
  const email: Omit<Email, 'created_at' | 'updated_at'> = {
    id: emailId,
    message_id: parsed.messageId,
    thread_id: null,
    from_address: parsed.from,
    from_name: parsed.fromName,
    to_address: parsed.to,
    subject: parsed.subject,
    body_text: parsed.text,
    body_html: parsed.html,
    snippet: parsed.snippet,
    received_at: parsed.date,
    is_read: false,
    is_starred: false,
    category: finalCategory,
    priority: finalPriority,
    status: 'unread',
    has_attachments: parsed.hasAttachments,
    attachments_json: parsed.attachments.length > 0 ? JSON.stringify(parsed.attachments) : null,
    headers_json: Object.keys(parsed.headers).length > 0 ? JSON.stringify(parsed.headers) : null,
    raw_source: rawSource,
  };

  emailQueries.insertEmail(email);

  // Assign to thread
  assignThread({
    id: emailId,
    message_id: parsed.messageId,
    subject: parsed.subject,
    from_address: parsed.from,
    to_address: parsed.to,
    in_reply_to: parsed.inReplyTo,
    references: parsed.references,
    snippet: parsed.snippet,
    received_at: parsed.date,
    category: finalCategory,
    priority: finalPriority,
  });

  // Log the classification
  logQueries.insertLog({
    id: uuid(),
    email_id: emailId,
    action: 'classify',
    details: JSON.stringify({
      category: finalCategory,
      priority: finalPriority,
      summary: classification.summary,
      suggestedAction: classification.suggestedAction,
      confidence: classification.confidence,
      rulesMatched: ruleMatches.length,
    }),
    ai_model: 'hermes-3',
    ai_prompt: classification.summary ? 'classification_prompt' : null,
    ai_response: JSON.stringify(classification),
    duration_ms: null,
    success: true,
  });

  // Broadcast to WebSocket clients
  const ws = getWebSocketManager();
  if (ws) {
    ws.broadcast({ type: 'new_email', payload: email });
    ws.broadcast({ type: 'stats_updated', payload: null });
  }

  log.info({ emailId, from: parsed.from, subject: parsed.subject, category: finalCategory }, 'Email processed');

  // Mark as seen on server
  try {
    await client?.messageFlagsAdd({ uid }, ['\\Seen'], { uid: true });
  } catch (err) {
    log.warn({ uid, err }, 'Failed to mark email as seen on IMAP server');
  }
}
