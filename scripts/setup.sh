#!/bin/bash
set -e

echo "🚀 Agentic Mail — Setup"
echo "======================="

PROJECT_DIR="/home/hermes_research/projects/agentic-mail"

# Check Node.js
NODE_VERSION=$(node --version 2>/dev/null | cut -d'v' -f2 | cut -d'.' -f1)
if [ -z "$NODE_VERSION" ] || [ "$NODE_VERSION" -lt 20 ]; then
    echo "❌ Node.js 20+ required. Found: $(node --version 2>/dev/null || echo 'not installed')"
    exit 1
fi
echo "✅ Node.js $(node --version)"

# Install backend dependencies
echo "📦 Installing backend dependencies..."
cd "$PROJECT_DIR/backend"
npm ci --production=false
echo "✅ Backend deps installed"

# Install frontend dependencies
echo "📦 Installing frontend dependencies..."
cd "$PROJECT_DIR/frontend"
npm ci
echo "✅ Frontend deps installed"

# Create data directory
mkdir -p "$PROJECT_DIR/data"
mkdir -p "$PROJECT_DIR/logs"
echo "✅ Data & logs directories created"

# Run migrations
echo "🗃️  Running database migrations..."
cd "$PROJECT_DIR/backend"
npx tsx src/db/migrations.ts
echo "✅ Database migrations complete"

# Build frontend
echo "🔨 Building frontend..."
cd "$PROJECT_DIR/frontend"
npx vite build
echo "✅ Frontend built"

# Copy built frontend to backend public dir
mkdir -p "$PROJECT_DIR/backend/public"
cp -r dist/* "$PROJECT_DIR/backend/public/"
echo "✅ Frontend copied to backend/public/"

# Setup PM2
echo "⚙️  Setting up PM2..."
cd "$PROJECT_DIR"
pm2 start scripts/ecosystem.config.cjs
pm2 save
echo "✅ PM2 configured"

echo ""
echo "🎉 Setup complete!"
echo ""
echo "Next steps:"
echo "  1. Edit backend/.env with your credentials:"
echo "     - IMAP_PASSWORD (Google App Password)"
echo "     - RESEND_API_KEY (from resend.com)"
echo "     - AI_GATEWAY_URL (if different from localhost:3000)"
echo ""
echo "  2. Start the server:"
echo "     pm2 restart agentic-mail"
echo ""
echo "  3. Open the panel:"
echo "     http://localhost:8080"
echo ""
echo "  4. (Optional) Setup nginx:"
echo "     sudo cp nginx/agentic-mail.conf /etc/nginx/sites-enabled/"
echo "     sudo nginx -t && sudo systemctl reload nginx"
echo ""
