import { getDb } from './connection.js';
import { childLogger } from '../utils/logger.js';

const log = childLogger('migrations');

export function runMigrations(): void {
  const db = getDb();

  log.info('Running database migrations…');

  db.exec(`
    -- Emails table
    CREATE TABLE IF NOT EXISTS emails (
      id TEXT PRIMARY KEY,
      message_id TEXT UNIQUE NOT NULL,
      thread_id TEXT REFERENCES threads(id),
      from_address TEXT NOT NULL,
      from_name TEXT,
      to_address TEXT NOT NULL,
      subject TEXT NOT NULL DEFAULT '',
      body_text TEXT,
      body_html TEXT,
      snippet TEXT,
      received_at TEXT NOT NULL,
      is_read INTEGER NOT NULL DEFAULT 0,
      is_starred INTEGER NOT NULL DEFAULT 0,
      category TEXT NOT NULL DEFAULT 'inbox',
      priority TEXT NOT NULL DEFAULT 'normal',
      status TEXT NOT NULL DEFAULT 'unread',
      has_attachments INTEGER NOT NULL DEFAULT 0,
      attachments_json TEXT,
      headers_json TEXT,
      raw_source TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_emails_thread ON emails(thread_id);
    CREATE INDEX IF NOT EXISTS idx_emails_category ON emails(category);
    CREATE INDEX IF NOT EXISTS idx_emails_status ON emails(status);
    CREATE INDEX IF NOT EXISTS idx_emails_priority ON emails(priority);
    CREATE INDEX IF NOT EXISTS idx_emails_received_at ON emails(received_at DESC);
    CREATE INDEX IF NOT EXISTS idx_emails_from ON emails(from_address);
    CREATE INDEX IF NOT EXISTS idx_emails_message_id ON emails(message_id);

    -- Threads table
    CREATE TABLE IF NOT EXISTS threads (
      id TEXT PRIMARY KEY,
      subject TEXT NOT NULL DEFAULT '',
      snippet TEXT,
      email_count INTEGER NOT NULL DEFAULT 0,
      last_activity_at TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      category TEXT NOT NULL DEFAULT 'inbox',
      priority TEXT NOT NULL DEFAULT 'normal',
      participants TEXT NOT NULL DEFAULT '[]',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_threads_status ON threads(status);
    CREATE INDEX IF NOT EXISTS idx_threads_last_activity ON threads(last_activity_at DESC);

    -- Agent logs
    CREATE TABLE IF NOT EXISTS agent_logs (
      id TEXT PRIMARY KEY,
      email_id TEXT REFERENCES emails(id),
      action TEXT NOT NULL,
      details TEXT,
      ai_model TEXT,
      ai_prompt TEXT,
      ai_response TEXT,
      duration_ms INTEGER,
      success INTEGER NOT NULL DEFAULT 1,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_logs_email ON agent_logs(email_id);
    CREATE INDEX IF NOT EXISTS idx_logs_action ON agent_logs(action);
    CREATE INDEX IF NOT EXISTS idx_logs_created ON agent_logs(created_at DESC);

    -- Rules
    CREATE TABLE IF NOT EXISTS rules (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      description TEXT,
      conditions_json TEXT NOT NULL DEFAULT '[]',
      actions_json TEXT NOT NULL DEFAULT '[]',
      is_active INTEGER NOT NULL DEFAULT 1,
      priority INTEGER NOT NULL DEFAULT 0,
      match_count INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    -- Sent emails
    CREATE TABLE IF NOT EXISTS sent_emails (
      id TEXT PRIMARY KEY,
      to_address TEXT NOT NULL,
      to_name TEXT,
      from_address TEXT NOT NULL,
      from_name TEXT,
      subject TEXT NOT NULL,
      body_html TEXT NOT NULL,
      body_text TEXT,
      in_reply_to TEXT,
      "references" TEXT,
      status TEXT NOT NULL DEFAULT 'queued',
      resend_id TEXT,
      error_message TEXT,
      thread_id TEXT REFERENCES threads(id),
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE INDEX IF NOT EXISTS idx_sent_status ON sent_emails(status);
    CREATE INDEX IF NOT EXISTS idx_sent_thread ON sent_emails(thread_id);

    -- Config (key-value store for runtime settings)
    CREATE TABLE IF NOT EXISTS config (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL,
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  log.info('Database migrations complete');
}
