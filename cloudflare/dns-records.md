# DNS Records for Agentic Mail

## Cloudflare Email Routing

Go to: Cloudflare Dashboard → yourdomain.com → Email → Email Routing

| Type | Name | Value | Priority | TTL |
|------|------|-------|----------|-----|
| MX | @ | route1.mx.cloudflare.net | 10 | Auto |
| MX | @ | route2.mx.cloudflare.net | 66 | Auto |

## Panel Subdomain

| Type | Name | Value | TTL |
|------|------|-------|-----|
| A | agentic-mail | 103.13.207.27 | Auto |

## SPF (for Resend deliverability)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| TXT | @ | "v=spf1 include:amazonses.com ~all" | Auto |

## DKIM (from Resend dashboard)

After adding your domain in Resend, you'll get DKIM records:

| Type | Name | Value | TTL |
|------|------|-------|-----|
| TXT | resend._domainkey | (from Resend dashboard) | Auto |

## DMARC (optional but recommended)

| Type | Name | Value | TTL |
|------|------|-------|-----|
| TXT | _dmarc | "v=DMARC1; p=quarantine; rua=mailto:dmarc@yourdomain.com" | Auto |

## Cloudflare Worker Setup

1. Go to Cloudflare Dashboard → Workers & Pages
2. Create Worker named `agentic-mail-webhook`
3. Paste contents of `cloudflare/worker.js`
4. Set environment variables:
   - `WEBHOOK_SECRET` = same as backend .env
   - `WEBHOOK_URL` = `https://agentic-mail.yourdomain.com/api/webhook`
5. Go to Email → Routing Rules
6. Add catch-all rule → Send to Worker `agentic-mail-webhook`
