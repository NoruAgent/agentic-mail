// Cloudflare Worker — Agentic Mail Webhook Forwarder
// Deploy this to Cloudflare Workers for email routing

export default {
  async email(message, env, ctx) {
    try {
      const raw = new Response(message.raw);
      const rawText = await raw.text();

      // Parse basic headers from raw email
      const getHeader = (name) => {
        const match = rawText.match(new RegExp(`^${name}:\\s*(.+)$`, 'mi'));
        return match ? match[1].trim() : '';
      };

      const payload = {
        message_id: getHeader('Message-ID') || crypto.randomUUID(),
        from: message.from,
        from_name: getHeader('From').replace(/<.*>/, '').trim() || message.from,
        to: message.to,
        subject: getHeader('Subject') || '(no subject)',
        body_text: rawText.split('\r\n\r\n').slice(1).join('\r\n\r\n'),
        headers: {
          'message-id': getHeader('Message-ID'),
          'in-reply-to': getHeader('In-Reply-To'),
          'references': getHeader('References'),
          'date': getHeader('Date'),
          'content-type': getHeader('Content-Type'),
        },
        timestamp: new Date().toISOString(),
      };

      // Generate HMAC signature
      const encoder = new TextEncoder();
      const key = await crypto.subtle.importKey(
        'raw',
        encoder.encode(env.WEBHOOK_SECRET),
        { name: 'HMAC', hash: 'SHA-256' },
        false,
        ['sign']
      );
      const signature = await crypto.subtle.sign(
        'HMAC',
        key,
        encoder.encode(JSON.stringify(payload))
      );
      const signatureHex = [...new Uint8Array(signature)]
        .map(b => b.toString(16).padStart(2, '0'))
        .join('');

      // Forward to VPS
      const response = await fetch(env.WEBHOOK_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Webhook-Secret': env.WEBHOOK_SECRET,
          'X-Webhook-Signature': signatureHex,
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        console.error(`Webhook returned ${response.status}: ${await response.text()}`);
      }
    } catch (err) {
      console.error('Email processing error:', err.message);
    }
  },

  async fetch(request, env, ctx) {
    return new Response('Agentic Mail Webhook Worker — OK', { status: 200 });
  },
};
