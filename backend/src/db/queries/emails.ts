import { getDb } from '../connection.js';
import type { Email, EmailCategory, EmailPriority, EmailStatus } from '../../types/index.js';

interface ListFilters {
  limit?: number;
  offset?: number;
  category?: EmailCategory;
  status?: EmailStatus;
  priority?: EmailPriority;
  search?: string;
  sort?: 'asc' | 'desc';
}

// ─── Insert ──────────────────────────────────────────────────────────

export function insertEmail(email: Omit<Email, 'created_at' | 'updated_at'>): Email {
  const db = getDb();
  const now = new Date().toISOString();
  const stmt = db.prepare(`
    INSERT INTO emails (
      id, message_id, thread_id, from_address, from_name, to_address,
      subject, body_text, body_html, snippet, received_at,
      is_read, is_starred, category, priority, status,
      has_attachments, attachments_json, headers_json, raw_source,
      created_at, updated_at
    ) VALUES (
      @id, @message_id, @thread_id, @from_address, @from_name, @to_address,
      @subject, @body_text, @body_html, @snippet, @received_at,
      @is_read, @is_starred, @category, @priority, @status,
      @has_attachments, @attachments_json, @headers_json, @raw_source,
      @created_at, @updated_at
    )
  `);

  stmt.run({
    ...email,
    is_read: email.is_read ? 1 : 0,
    is_starred: email.is_starred ? 1 : 0,
    has_attachments: email.has_attachments ? 1 : 0,
    created_at: now,
    updated_at: now,
  });

  return { ...email, created_at: now, updated_at: now };
}

// ─── Get by ID ───────────────────────────────────────────────────────

export function getEmailById(id: string): Email | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM emails WHERE id = ?').get(id) as Email | undefined;
  return row ?? null;
}

export function getEmailByMessageId(messageId: string): Email | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM emails WHERE message_id = ?').get(messageId) as Email | undefined;
  return row ?? null;
}

// ─── List with filters ───────────────────────────────────────────────

export function listEmails(filters: ListFilters = {}): { emails: Email[]; total: number } {
  const db = getDb();
  const { limit = 50, offset = 0, category, status, priority, search, sort = 'desc' } = filters;

  const conditions: string[] = [];
  const params: Record<string, unknown> = {};

  if (category) {
    conditions.push('category = @category');
    params.category = category;
  }
  if (status) {
    conditions.push('status = @status');
    params.status = status;
  }
  if (priority) {
    conditions.push('priority = @priority');
    params.priority = priority;
  }
  if (search) {
    conditions.push('(subject LIKE @search OR from_address LIKE @search OR snippet LIKE @search)');
    params.search = `%${search}%`;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';
  const order = sort === 'asc' ? 'ASC' : 'DESC';

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM emails ${where}`).get(params) as { count: number };
  const emails = db
    .prepare(`SELECT * FROM emails ${where} ORDER BY received_at ${order} LIMIT @limit OFFSET @offset`)
    .all({ ...params, limit, offset }) as Email[];

  return { emails, total: countRow.count };
}

// ─── Update status ───────────────────────────────────────────────────

export function updateEmailStatus(id: string, status: EmailStatus): Email | null {
  const db = getDb();
  const now = new Date().toISOString();
  const isRead = status === 'read' || status === 'archived' ? 1 : 0;
  const isStarred = status === 'starred' ? 1 : 0;

  const result = db
    .prepare(
      `UPDATE emails SET status = @status, is_read = @is_read, is_starred = @is_starred, updated_at = @updated_at WHERE id = @id`,
    )
    .run({ id, status, is_read: isRead, is_starred: isStarred, updated_at: now });

  if (result.changes === 0) return null;
  return getEmailById(id);
}

// ─── Delete ──────────────────────────────────────────────────────────

export function deleteEmail(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM emails WHERE id = ?').run(id);
  return result.changes > 0;
}

// ─── Update thread assignment ────────────────────────────────────────

export function updateEmailThread(id: string, threadId: string): void {
  const db = getDb();
  const now = new Date().toISOString();
  db.prepare('UPDATE emails SET thread_id = @thread_id, updated_at = @updated_at WHERE id = @id').run({
    id,
    thread_id: threadId,
    updated_at: now,
  });
}

// ─── Count helpers ───────────────────────────────────────────────────

export function countEmails(): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM emails').get() as { count: number };
  return row.count;
}

export function countUnread(): number {
  const db = getDb();
  const row = db.prepare("SELECT COUNT(*) as count FROM emails WHERE status = 'unread'").get() as { count: number };
  return row.count;
}

export function countSince(isoDate: string): number {
  const db = getDb();
  const row = db.prepare('SELECT COUNT(*) as count FROM emails WHERE received_at >= ?').get(isoDate) as {
    count: number;
  };
  return row.count;
}
