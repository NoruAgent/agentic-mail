import { Resend } from 'resend';
import { v4 as uuid } from 'uuid';
import { config } from '../config.js';
import { childLogger } from '../utils/logger.js';
import * as sentQueries from '../db/queries/sent.js';
import type { SendEmailRequest, SentEmail } from '../types/index.js';

const log = childLogger('resend');

let resend: Resend | null = null;

function getClient(): Resend {
  if (!resend) {
    if (!config.RESEND_API_KEY) {
      throw new Error('RESEND_API_KEY not configured');
    }
    resend = new Resend(config.RESEND_API_KEY);
  }
  return resend;
}

export async function sendEmail(req: SendEmailRequest): Promise<SentEmail> {
  const id = uuid();
  const fromAddress = req.from ?? config.EMAIL_FROM;
  const fromName = req.fromName ?? null;

  // Insert into sent_emails as queued
  const sentEmail = sentQueries.insertSentEmail({
    id,
    to_address: req.to,
    to_name: req.toName ?? null,
    from_address: fromAddress,
    from_name: fromName,
    subject: req.subject,
    body_html: req.html ?? `<p>${(req.text ?? '').replace(/\n/g, '<br>')}</p>`,
    body_text: req.text ?? null,
    in_reply_to: req.inReplyTo ?? null,
    references: req.references ?? null,
    status: 'queued',
    resend_id: null,
    error_message: null,
    thread_id: req.threadId ?? null,
  });

  try {
    sentQueries.updateSentStatus(id, 'sending');

    const client = getClient();

    const sendPayload: Record<string, unknown> = {
      from: fromName ? `${fromName} <${fromAddress}>` : fromAddress,
      to: [req.toName ? `${req.toName} <${req.to}>` : req.to],
      subject: req.subject,
      html: req.html,
      text: req.text,
    };

    // Add reply headers if replying
    if (req.inReplyTo) {
      sendPayload.headers = {
        'In-Reply-To': req.inReplyTo,
        ...(req.references ? { References: req.references } : {}),
      };
    }

    const result = await client.emails.send(sendPayload as unknown as Parameters<typeof client.emails.send>[0]);

    if (result.error) {
      throw new Error(result.error.message);
    }

    sentQueries.updateSentStatus(id, 'sent', result.data?.id);
    log.info({ to: req.to, subject: req.subject, resendId: result.data?.id }, 'Email sent');

    return sentQueries.listSentEmails(1, 0).emails[0] ?? sentEmail;
  } catch (err) {
    const errorMsg = err instanceof Error ? err.message : String(err);
    sentQueries.updateSentStatus(id, 'failed', undefined, errorMsg);
    log.error({ err, to: req.to, subject: req.subject }, 'Failed to send email');
    throw err;
  }
}
