import { getDb } from '../connection.js';
import type { SentEmail, SentStatus } from '../../types/index.js';

export function insertSentEmail(email: Omit<SentEmail, 'created_at' | 'updated_at'>): SentEmail {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO sent_emails (
      id, to_address, to_name, from_address, from_name, subject,
      body_html, body_text, in_reply_to, "references", status,
      resend_id, error_message, thread_id, created_at, updated_at
    ) VALUES (
      @id, @to_address, @to_name, @from_address, @from_name, @subject,
      @body_html, @body_text, @in_reply_to, @references, @status,
      @resend_id, @error_message, @thread_id, @created_at, @updated_at
    )
  `).run({ ...email, created_at: now, updated_at: now });

  return { ...email, created_at: now, updated_at: now };
}

export function updateSentStatus(id: string, status: SentStatus, resendId?: string, error?: string): void {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(
    `UPDATE sent_emails SET status = @status, resend_id = @resend_id, error_message = @error_message, updated_at = @updated_at WHERE id = @id`,
  ).run({ id, status, resend_id: resendId ?? null, error_message: error ?? null, updated_at: now });
}

export function listSentEmails(limit = 50, offset = 0): { emails: SentEmail[]; total: number } {
  const db = getDb();

  const countRow = db.prepare('SELECT COUNT(*) as count FROM sent_emails').get() as { count: number };
  const emails = db
    .prepare('SELECT * FROM sent_emails ORDER BY created_at DESC LIMIT ? OFFSET ?')
    .all(limit, offset) as SentEmail[];

  return { emails, total: countRow.count };
}
