import { simpleParser, type ParsedMail } from 'mailparser';
import type { Attachment } from '../types/index.js';
import { childLogger } from '../utils/logger.js';

const log = childLogger('emailParser');

export interface ParsedEmailResult {
  messageId: string;
  from: string;
  fromName: string | null;
  to: string;
  subject: string;
  text: string | null;
  html: string | null;
  snippet: string | null;
  date: string;
  inReplyTo: string | null;
  references: string | null;
  attachments: Attachment[];
  hasAttachments: boolean;
  headers: Record<string, string>;
}

export async function parseRawEmail(raw: string | Buffer): Promise<ParsedEmailResult> {
  const parsed: ParsedMail = await simpleParser(raw);

  const fromObj = Array.isArray(parsed.from) ? parsed.from[0] : parsed.from;
  const toObj = Array.isArray(parsed.to) ? parsed.to[0] : parsed.to;
  const fromAddress = fromObj?.value?.[0]?.address ?? 'unknown@unknown.com';
  const fromName = fromObj?.value?.[0]?.name ?? null;
  const toAddress = toObj?.value?.[0]?.address ?? 'unknown@unknown.com';

  const text = parsed.text ?? null;
  const html = parsed.html ?? null;

  // Build snippet (first 200 chars of text body)
  let snippet: string | null = null;
  if (text) {
    snippet = text.replace(/\s+/g, ' ').trim().slice(0, 200);
  } else if (html) {
    // Strip HTML tags for snippet
    snippet = html
      .replace(/<[^>]*>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, 200);
  }

  const attachments: Attachment[] = (parsed.attachments ?? []).map((a) => ({
    filename: a.filename ?? 'attachment',
    contentType: a.contentType,
    size: a.size,
    contentId: a.contentId || undefined,
  }));

  // Collect headers as string record
  const headers: Record<string, string> = {};
  parsed.headers.forEach((value, key) => {
    headers[key] = typeof value === 'string' ? value : JSON.stringify(value);
  });

  // Normalize In-Reply-To and References
  const inReplyTo = parsed.inReplyTo ?? null;
  let references: string | null = null;
  if (parsed.references) {
    if (Array.isArray(parsed.references)) {
      references = parsed.references.join(' ');
    } else {
      references = String(parsed.references);
    }
  }

  return {
    messageId: parsed.messageId ?? `<${Date.now()}@agentic-mail>`,
    from: fromAddress,
    fromName,
    to: toAddress,
    subject: parsed.subject ?? '(no subject)',
    text,
    html,
    snippet,
    date: parsed.date?.toISOString() ?? new Date().toISOString(),
    inReplyTo,
    references,
    attachments,
    hasAttachments: attachments.length > 0,
    headers,
  };
}

export function extractParsedFields(raw: string | Buffer): Promise<ParsedEmailResult> {
  return parseRawEmail(raw);
}
