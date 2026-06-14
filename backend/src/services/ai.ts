import { config } from '../config.js';
import { childLogger } from '../utils/logger.js';
import type { EmailCategory, EmailPriority } from '../types/index.js';

const log = childLogger('ai');

interface ClassificationResult {
  category: EmailCategory;
  priority: EmailPriority;
  summary: string;
  suggestedAction: string;
  confidence: number;
}

const CLASSIFICATION_PROMPT = `You are an email classification agent. Analyze the following email and return a JSON object with exactly these fields:

- category: one of "inbox", "work", "personal", "promotions", "updates", "notifications", "spam"
- priority: one of "urgent", "high", "normal", "low"
- summary: a one-sentence summary of the email
- suggestedAction: a brief suggestion for how to handle this email (e.g., "Reply immediately", "Archive", "Unsubscribe", "Review later")
- confidence: a number between 0 and 1 indicating your confidence in the classification

IMPORTANT: Return ONLY the JSON object, no markdown fences, no explanation text.

Email to classify:
From: {from}
To: {to}
Subject: {subject}
Body: {body}`;

const FALLBACK_RESULT: ClassificationResult = {
  category: 'inbox',
  priority: 'normal',
  summary: 'Email received (AI classification unavailable)',
  suggestedAction: 'Review manually',
  confidence: 0,
};

export async function classifyEmail(email: {
  from_address: string;
  to_address: string;
  subject: string;
  body_text: string | null;
}): Promise<ClassificationResult> {
  if (!config.AI_ENABLED) {
    log.info('AI classification disabled, using fallback');
    return FALLBACK_RESULT;
  }

  const startTime = Date.now();

  try {
    const prompt = CLASSIFICATION_PROMPT.replace('{from}', email.from_address)
      .replace('{to}', email.to_address)
      .replace('{subject}', email.subject)
      .replace('{body}', (email.body_text ?? '').slice(0, 2000));

    const response = await fetch(`${config.AI_GATEWAY_URL}/v1/chat/completions`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: 'hermes-3',
        messages: [
          { role: 'system', content: 'You are a precise email classifier. Return only valid JSON.' },
          { role: 'user', content: prompt },
        ],
        temperature: 0.1,
        max_tokens: 300,
      }),
      signal: AbortSignal.timeout(15_000),
    });

    if (!response.ok) {
      throw new Error(`AI gateway returned ${response.status}`);
    }

    const data = (await response.json()) as {
      choices?: Array<{ message?: { content?: string } }>;
    };

    const content = data.choices?.[0]?.message?.content?.trim();
    if (!content) throw new Error('Empty AI response');

    // Try to extract JSON from response (handle markdown fences)
    let jsonStr = content;
    const codeBlockMatch = content.match(/```(?:json)?\s*([\s\S]*?)```/);
    if (codeBlockMatch) {
      jsonStr = codeBlockMatch[1].trim();
    }

    const parsed = JSON.parse(jsonStr) as ClassificationResult;

    const duration = Date.now() - startTime;
    log.info({ duration, category: parsed.category, priority: parsed.priority }, 'AI classification complete');

    return {
      category: validateCategory(parsed.category),
      priority: validatePriority(parsed.priority),
      summary: String(parsed.summary ?? 'No summary'),
      suggestedAction: String(parsed.suggestedAction ?? 'Review'),
      confidence: Math.min(1, Math.max(0, Number(parsed.confidence) ?? 0.5)),
    };
  } catch (err) {
    const duration = Date.now() - startTime;
    log.warn({ err, duration }, 'AI classification failed, using fallback');
    return { ...FALLBACK_RESULT };
  }
}

function validateCategory(val: string): EmailCategory {
  const valid: EmailCategory[] = ['inbox', 'work', 'personal', 'promotions', 'updates', 'notifications', 'spam'];
  return valid.includes(val as EmailCategory) ? (val as EmailCategory) : 'inbox';
}

function validatePriority(val: string): EmailPriority {
  const valid: EmailPriority[] = ['urgent', 'high', 'normal', 'low'];
  return valid.includes(val as EmailPriority) ? (val as EmailPriority) : 'normal';
}

export type { ClassificationResult };
