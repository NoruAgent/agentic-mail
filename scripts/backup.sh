#!/bin/bash
set -e

PROJECT_DIR="/home/hermes_research/projects/agentic-mail"
BACKUP_DIR="$PROJECT_DIR/backups"
DB_FILE="$PROJECT_DIR/data/mail.db"
MAX_BACKUPS=30

mkdir -p "$BACKUP_DIR"

TIMESTAMP=$(date +%Y%m%d_%H%M%S)
BACKUP_FILE="$BACKUP_DIR/mail_$TIMESTAMP.db"

# Backup with SQLite backup command (safe for concurrent access)
sqlite3 "$DB_FILE" ".backup '$BACKUP_FILE'"

# Compress
gzip "$BACKUP_FILE"

# Cleanup old backups
ls -t "$BACKUP_DIR"/mail_*.db.gz 2>/dev/null | tail -n +$((MAX_BACKUPS + 1)) | xargs -r rm

echo "✅ Backup complete: mail_$TIMESTAMP.db.gz"
echo "📊 Total backups: $(ls "$BACKUP_DIR"/mail_*.db.gz 2>/dev/null | wc -l)"
