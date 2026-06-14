import { getDb } from '../connection.js';
import type { Thread, Email } from '../../types/index.js';

// ─── Insert ──────────────────────────────────────────────────────────

export function insertThread(thread: Omit<Thread, 'created_at' | 'updated_at'>): Thread {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO threads (
      id, subject, snippet, email_count, last_activity_at,
      status, category, priority, participants, created_at, updated_at
    ) VALUES (
      @id, @subject, @snippet, @email_count, @last_activity_at,
      @status, @category, @priority, @participants, @created_at, @updated_at
    )
  `).run({
    ...thread,
    created_at: now,
    updated_at: now,
  });

  return { ...thread, created_at: now, updated_at: now };
}

// ─── Get by ID ───────────────────────────────────────────────────────

export function getThreadById(id: string): Thread | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM threads WHERE id = ?').get(id) as Thread | undefined;
  return row ?? null;
}

// ─── List ────────────────────────────────────────────────────────────

export function listThreads(options: { limit?: number; offset?: number; status?: string } = {}): {
  threads: Thread[];
  total: number;
} {
  const db = getDb();
  const { limit = 50, offset = 0, status } = options;

  const where = status ? 'WHERE status = @status' : '';
  const params: Record<string, unknown> = { limit, offset };
  if (status) params.status = status;

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM threads ${where}`).get(params) as { count: number };
  const threads = db
    .prepare(`SELECT * FROM threads ${where} ORDER BY last_activity_at DESC LIMIT @limit OFFSET @offset`)
    .all(params) as Thread[];

  return { threads, total: countRow.count };
}

// ─── Update status ───────────────────────────────────────────────────

export function updateThreadStatus(id: string, status: string): Thread | null {
  const db = getDb();
  const now = new Date().toISOString();
  const result = db
    .prepare('UPDATE threads SET status = @status, updated_at = @updated_at WHERE id = @id')
    .run({ id, status, updated_at: now });

  if (result.changes === 0) return null;
  return getThreadById(id);
}

// ─── Get emails in a thread ──────────────────────────────────────────

export function getThreadEmails(threadId: string): Email[] {
  const db = getDb();
  return db
    .prepare('SELECT * FROM emails WHERE thread_id = ? ORDER BY received_at ASC')
    .all(threadId) as Email[];
}

// ─── Update thread metadata ──────────────────────────────────────────

export function updateThreadMeta(id: string): void {
  const db = getDb();
  const now = new Date().toISOString();

  const stats = db
    .prepare(
      `SELECT COUNT(*) as email_count,
              MAX(received_at) as last_activity,
              GROUP_CONCAT(DISTINCT from_address) as participants_from,
              GROUP_CONCAT(DISTINCT to_address) as participants_to
       FROM emails WHERE thread_id = ?`,
    )
    .get(id) as {
    email_count: number;
    last_activity: string | null;
    participants_from: string | null;
    participants_to: string | null;
  };

  const participants = new Set<string>();
  if (stats.participants_from) stats.participants_from.split(',').forEach((p) => participants.add(p));
  if (stats.participants_to) stats.participants_to.split(',').forEach((p) => participants.add(p));

  db.prepare(
    `UPDATE threads SET
      email_count = @email_count,
      last_activity_at = @last_activity,
      participants = @participants,
      updated_at = @updated_at
     WHERE id = @id`,
  ).run({
    id,
    email_count: stats.email_count,
    last_activity: stats.last_activity ?? now,
    participants: JSON.stringify([...participants]),
    updated_at: now,
  });
}

// ─── Find or create by subject ───────────────────────────────────────

export function findByNormalizedSubject(normalizedSubject: string): Thread | null {
  const db = getDb();
  // We store the raw subject; do a case-insensitive match
  const row = db
    .prepare("SELECT * FROM threads WHERE LOWER(subject) = LOWER(?) ORDER BY last_activity_at DESC LIMIT 1")
    .get(normalizedSubject) as Thread | undefined;
  return row ?? null;
}
