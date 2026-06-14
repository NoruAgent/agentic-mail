// ─── Core Domain Types ───────────────────────────────────────────────

export interface Email {
  id: string;
  message_id: string;
  thread_id: string | null;
  from_address: string;
  from_name: string | null;
  to_address: string;
  subject: string;
  body_text: string | null;
  body_html: string | null;
  snippet: string | null;
  received_at: string; // ISO 8601
  is_read: boolean;
  is_starred: boolean;
  category: EmailCategory;
  priority: EmailPriority;
  status: EmailStatus;
  has_attachments: boolean;
  attachments_json: string | null; // JSON string of Attachment[]
  headers_json: string | null;
  raw_source: string | null;
  created_at: string;
  updated_at: string;
}

export type EmailCategory =
  | 'inbox'
  | 'work'
  | 'personal'
  | 'promotions'
  | 'updates'
  | 'notifications'
  | 'spam'
  | 'archived'
  | 'sent'
  | 'draft';

export type EmailPriority = 'urgent' | 'high' | 'normal' | 'low';

export type EmailStatus = 'unread' | 'read' | 'archived' | 'deleted' | 'starred';

export interface Thread {
  id: string;
  subject: string;
  snippet: string | null;
  email_count: number;
  last_activity_at: string;
  status: ThreadStatus;
  category: EmailCategory;
  priority: EmailPriority;
  participants: string; // JSON array of addresses
  created_at: string;
  updated_at: string;
}

export type ThreadStatus = 'active' | 'archived' | 'closed';

export interface AgentLog {
  id: string;
  email_id: string | null;
  action: string;
  details: string | null;
  ai_model: string | null;
  ai_prompt: string | null;
  ai_response: string | null;
  duration_ms: number | null;
  success: boolean;
  created_at: string;
}

export interface Rule {
  id: string;
  name: string;
  description: string | null;
  conditions_json: string; // JSON: RuleCondition[]
  actions_json: string;    // JSON: RuleAction[]
  is_active: boolean;
  priority: number;
  match_count: number;
  created_at: string;
  updated_at: string;
}

export interface RuleCondition {
  field: 'from' | 'to' | 'subject' | 'body';
  operator: 'contains' | 'equals' | 'starts_with' | 'ends_with' | 'regex';
  value: string;
}

export interface RuleAction {
  type: 'set_category' | 'set_priority' | 'mark_read' | 'archive' | 'star' | 'add_label';
  value: string;
}

export interface SentEmail {
  id: string;
  to_address: string;
  to_name: string | null;
  from_address: string;
  from_name: string | null;
  subject: string;
  body_html: string;
  body_text: string | null;
  in_reply_to: string | null;
  references: string | null;
  status: SentStatus;
  resend_id: string | null;
  error_message: string | null;
  thread_id: string | null;
  created_at: string;
  updated_at: string;
}

export type SentStatus = 'queued' | 'sending' | 'sent' | 'failed';

export interface Attachment {
  filename: string;
  contentType: string;
  size: number;
  contentId?: string;
}

// ─── Request / Response Types ────────────────────────────────────────

export interface EmailListQuery {
  limit?: number;
  offset?: number;
  category?: EmailCategory;
  status?: EmailStatus;
  priority?: EmailPriority;
  search?: string;
  sort?: 'asc' | 'desc';
}

export interface SendEmailRequest {
  to: string;
  toName?: string;
  from?: string;
  fromName?: string;
  subject: string;
  html?: string;
  text?: string;
  inReplyTo?: string;
  references?: string;
  threadId?: string;
}

export interface WebhookPayload {
  from: string;
  fromName?: string;
  to: string;
  subject: string;
  text?: string;
  html?: string;
  messageId?: string;
  inReplyTo?: string;
  references?: string;
  date?: string;
  headers?: Record<string, string>;
  attachments?: Array<{
    filename: string;
    contentType: string;
    content: string; // base64
  }>;
}

export interface DashboardStats {
  totalEmails: number;
  unreadCount: number;
  todayCount: number;
  weekCount: number;
  categoryBreakdown: Record<string, number>;
  priorityBreakdown: Record<string, number>;
  volumeByDay: Array<{ date: string; count: number }>;
  recentActivity: AgentLog[];
}

export interface WSMessage {
  type: 'new_email' | 'email_updated' | 'thread_updated' | 'stats_updated' | 'log_added';
  payload: unknown;
}
