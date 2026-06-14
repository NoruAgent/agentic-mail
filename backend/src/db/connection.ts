import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';
import { config } from '../config.js';
import { childLogger } from '../utils/logger.js';

const log = childLogger('db');

let db: Database.Database | null = null;

export function getDb(): Database.Database {
  if (db) return db;

  const dbDir = path.dirname(config.DB_PATH);
  if (!fs.existsSync(dbDir)) {
    fs.mkdirSync(dbDir, { recursive: true });
  }

  db = new Database(config.DB_PATH, {
    verbose: config.LOG_LEVEL === 'debug' ? (msg) => log.debug(String(msg)) : undefined,
  });

  // Performance settings
  db.pragma('journal_mode = WAL');
  db.pragma('foreign_keys = ON');
  db.pragma('busy_timeout = 5000');
  db.pragma('synchronous = NORMAL');
  db.pragma('cache_size = -64000'); // 64MB

  log.info({ path: config.DB_PATH }, 'SQLite database connected');
  return db;
}

export function closeDb(): void {
  if (db) {
    db.close();
    db = null;
    log.info('SQLite database closed');
  }
}
