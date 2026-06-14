# Agentic Mail

**AI-powered email agent** — receive, classify, and respond to emails autonomously with a modern web dashboard.

## Architecture

```
[Email Sender] → [Gmail/Cloudflare] → [IMAP Poller / Webhook]
                                              ↓
                                    [Fastify Backend :8080]
                                         ↓          ↓
                                   [SQLite DB]  [AI Classifier]
                                         ↓
                                    [React Panel]
                                   (served by backend)
```

## Quick Start

```bash
# 1. Setup
cd /home/hermes_research/projects/agentic-mail
bash scripts/setup.sh

# 2. Configure credentials
nano backend/.env
# Set: IMAP_PASSWORD, RESEND_API_KEY

# 3. Restart
pm2 restart agentic-mail

# 4. Open panel
# http://localhost:8080
```

## Tech Stack

- **Backend:** Fastify 5 + TypeScript + SQLite (better-sqlite3)
- **Frontend:** React 19 + Vite 6 + Tailwind CSS 4 + Recharts
- **AI:** Hermes Gateway integration for email classification
- **Email In:** IMAP polling (Gmail) + Cloudflare Worker webhook
- **Email Out:** Resend API
- **Real-time:** WebSocket push
- **Process:** PM2 with auto-restart

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| POST | `/api/webhook` | Receive inbound email |
| GET | `/api/emails` | List emails (filterable) |
| GET | `/api/emails/:id` | Get email detail |
| PUT | `/api/emails/:id/status` | Update email status |
| GET | `/api/threads` | List threads |
| GET | `/api/threads/:id` | Thread with all emails |
| POST | `/api/send` | Send email via Resend |
| POST | `/api/emails/:id/analyze` | Re-run AI classification |
| POST | `/api/emails/:id/draft` | Generate AI draft reply |
| GET | `/api/stats` | Dashboard statistics |
| GET | `/api/rules` | List automation rules |
| POST | `/api/rules` | Create rule |
| GET | `/api/logs` | Agent action logs |
| WS | `/ws` | Real-time updates |

## File Structure

```
~/projects/agentic-mail/
├── backend/           # Fastify TypeScript backend
│   ├── src/
│   │   ├── server.ts          # Entry point
│   │   ├── config.ts          # Environment config
│   │   ├── routes/            # API routes (8 files)
│   │   ├── services/          # Business logic (6 files)
│   │   ├── db/                # SQLite + queries (7 files)
│   │   ├── types/             # TypeScript interfaces
│   │   └── utils/             # Logger, validators
│   ├── public/                # Built frontend files
│   └── .env                   # Configuration
├── frontend/          # React dashboard
│   ├── src/
│   │   ├── pages/             # 9 pages
│   │   ├── components/        # 15+ components
│   │   ├── hooks/             # 6 custom hooks
│   │   └── api/               # API client
│   └── dist/                  # Built files
├── data/              # SQLite database
├── logs/              # Application logs
├── scripts/           # Deploy, backup, setup
├── nginx/             # Nginx config
├── cloudflare/        # Worker + DNS records
└── README.md
```

## Deployment

### PM2 (default)
```bash
pm2 start scripts/ecosystem.config.cjs
pm2 save
```

### Nginx (optional)
```bash
sudo cp nginx/agentic-mail.conf /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

### Cloudflare Email Routing
See `cloudflare/dns-records.md` for DNS setup and Worker deployment.

## Environment Variables

| Variable | Default | Description |
|----------|---------|-------------|
| PORT | 8080 | Server port |
| DB_PATH | ./data/mail.db | SQLite database path |
| IMAP_HOST | imap.gmail.com | IMAP server |
| IMAP_USER | - | Email address |
| IMAP_PASSWORD | - | App password |
| RESEND_API_KEY | - | Resend API key |
| AI_GATEWAY_URL | http://localhost:3000 | AI endpoint |
| AI_ENABLED | true | Enable AI classification |

## Backup

```bash
bash scripts/backup.sh
# Creates timestamped SQLite backup in backups/
# Keeps last 30 backups, auto-compressed
```

## Status

- ✅ Backend: Running on port 8080
- ✅ Frontend: Built and served by backend
- ✅ Database: SQLite with auto-migrations
- ✅ Webhook: Accepting inbound emails
- ✅ IMAP Poller: Ready (needs App Password)
- ✅ AI Classifier: Integrated (needs AI Gateway)
- ✅ WebSocket: Real-time push active
- ⏳ Email Send: Needs Resend API key
- ⏳ Cloudflare Routing: Needs domain setup
