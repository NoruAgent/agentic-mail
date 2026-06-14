import { getDb } from '../connection.js';
import type { AgentLog } from '../../types/index.js';

export function insertLog(log: Omit<AgentLog, 'created_at'>): AgentLog {
  const db = getDb();
  const now = new Date().toISOString();

  db.prepare(`
    INSERT INTO agent_logs (id, email_id, action, details, ai_model, ai_prompt, ai_response, duration_ms, success, created_at)
    VALUES (@id, @email_id, @action, @details, @ai_model, @ai_prompt, @ai_response, @duration_ms, @success, @created_at)
  `).run({
    ...log,
    success: log.success ? 1 : 0,
    created_at: now,
  });

  return { ...log, created_at: now };
}

export function listLogs(options: { limit?: number; offset?: number; emailId?: string; action?: string } = {}): {
  logs: AgentLog[];
  total: number;
} {
  const db = getDb();
  const { limit = 50, offset = 0, emailId, action } = options;

  const conditions: string[] = [];
  const params: Record<string, unknown> = { limit, offset };

  if (emailId) {
    conditions.push('email_id = @emailId');
    params.emailId = emailId;
  }
  if (action) {
    conditions.push('action = @action');
    params.action = action;
  }

  const where = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const countRow = db.prepare(`SELECT COUNT(*) as count FROM agent_logs ${where}`).get(params) as { count: number };
  const logs = db
    .prepare(`SELECT * FROM agent_logs ${where} ORDER BY created_at DESC LIMIT @limit OFFSET @offset`)
    .all(params) as AgentLog[];

  return { logs, total: countRow.count };
}

export function getRecentLogs(limit = 10): AgentLog[] {
  const db = getDb();
  return db.prepare('SELECT * FROM agent_logs ORDER BY created_at DESC LIMIT ?').all(limit) as AgentLog[];
}
