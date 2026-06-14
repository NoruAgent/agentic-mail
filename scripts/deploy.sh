#!/bin/bash
set -e

echo "🚀 Agentic Mail — Deploy"
echo "========================"

PROJECT_DIR="/home/hermes_research/projects/agentic-mail"

cd "$PROJECT_DIR"

# Pull latest
echo "📥 Pulling latest code..."
git pull origin main 2>/dev/null || echo "Not a git repo, skipping pull"

# Backend
echo "📦 Installing backend dependencies..."
cd "$PROJECT_DIR/backend"
npm ci --production=false

echo "🗃️  Running migrations..."
npx tsx src/db/migrations.ts

# Frontend
echo "🔨 Building frontend..."
cd "$PROJECT_DIR/frontend"
npm ci
npx vite build

# Copy to backend public
mkdir -p "$PROJECT_DIR/backend/public"
cp -r dist/* "$PROJECT_DIR/backend/public/"

# Backup before restart
echo "💾 Pre-deploy backup..."
bash "$PROJECT_DIR/scripts/backup.sh" 2>/dev/null || true

# Restart
echo "🔄 Restarting..."
cd "$PROJECT_DIR"
pm2 restart agentic-mail

# Health check
sleep 3
HEALTH=$(curl -s http://localhost:8080/api/health 2>/dev/null || echo '{}')
if echo "$HEALTH" | grep -q '"ok"'; then
    echo "✅ Deploy successful! Server healthy."
else
    echo "⚠️  Health check failed. Check logs:"
    echo "   pm2 logs agentic-mail --lines 50"
    exit 1
fi
