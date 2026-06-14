// ─── Email ───────────────────────────────────────────────────────────────────

export interface EmailAddress {
  name?: string;
  address: string;
}

export type EmailStatus = 'unread' | 'read' | 'archived' | 'deleted' | 'spam';
export type EmailPriority = 'low' | 'normal' | 'high' | 'critical';
export type EmailCategory =
  | 'inbox'
  | 'work'
  | 'personal'
  | 'finance'
  | 'travel'
  | 'social'
  | 'promotions'
  | 'updates'
  | 'spam'
  | 'other';

export interface Email {
  id: string;
  message_id: string;
  from: EmailAddress;
  to: EmailAddress[];
  cc?: EmailAddress[];
  bcc?: EmailAddress[];
  subject: string;
  body_text: string;
  body_html: string;
  date: string;
  status: EmailStatus;
  category: EmailCategory;
  priority: EmailPriority;
  thread_id?: string;
  in_reply_to?: string;
  references?: string[];
  labels?: string[];
  has_attachments: boolean;
  attachments?: Attachment[];
  ai_summary?: string;
  ai_sentiment?: string;
  ai_action_items?: string[];
  ai_confidence?: number;
  created_at: string;
  updated_at: string;
}

export interface Attachment {
  filename: string;
  content_type: string;
  size: number;
}

// ─── Thread ──────────────────────────────────────────────────────────────────

export type ThreadStatus = 'active' | 'resolved' | 'archived' | 'waiting';

export interface Thread {
  id: string;
  subject: string;
  participants: EmailAddress[];
  email_count: number;
  last_activity: string;
  status: ThreadStatus;
  category?: EmailCategory;
  priority?: EmailPriority;
  has_unread: boolean;
  snippet: string;
  created_at: string;
  updated_at: string;
}

// ─── Rules ───────────────────────────────────────────────────────────────────

export interface RuleCondition {
  field: string;
  operator: 'equals' | 'contains' | 'starts_with' | 'ends_with' | 'regex' | 'in';
  value: string | string[];
}

export interface RuleAction {
  type: 'set_status' | 'set_category' | 'set_priority' | 'add_label' | 'forward' | 'auto_reply' | 'delete' | 'archive';
  value: string;
}

export interface Rule {
  id: string;
  name: string;
  description?: string;
  enabled: boolean;
  priority: number;
  conditions: RuleCondition[];
  condition_match: 'all' | 'any';
  actions: RuleAction[];
  match_count: number;
  last_matched?: string;
  created_at: string;
  updated_at: string;
}

// ─── Agent Log ───────────────────────────────────────────────────────────────

export interface AgentLog {
  id: string;
  email_id: string;
  action: string;
  details: string;
  confidence: number;
  reasoning?: string;
  result?: string;
  created_at: string;
}

// ─── Stats ───────────────────────────────────────────────────────────────────

export interface StatsOverview {
  total_emails: number;
  unread_count: number;
  active_threads: number;
  agent_actions_today: number;
  avg_response_time: string;
  emails_today: number;
  critical_pending: number;
  ai_accuracy: number;
}

export interface VolumeDataPoint {
  date: string;
  count: number;
}

export interface CategoryStat {
  category: string;
  count: number;
  percentage: number;
}

export interface PriorityStat {
  priority: string;
  count: number;
}

export interface ActivityStat {
  hour: string;
  count: number;
}

// ─── Config ──────────────────────────────────────────────────────────────────

export interface ConfigItem {
  key: string;
  value: string;
  description?: string;
}

// ─── API ─────────────────────────────────────────────────────────────────────

export interface PaginatedResponse<T> {
  data: T[];
  total: number;
  limit: number;
  offset: number;
}

export interface SendEmailRequest {
  to: string[];
  cc?: string[];
  bcc?: string[];
  subject: string;
  body: string;
  in_reply_to?: string;
  thread_id?: string;
}

export interface AnalyzeResult {
  summary: string;
  sentiment: string;
  action_items: string[];
  category: string;
  priority: string;
  confidence: number;
}

export interface DraftResult {
  draft: string;
  tone: string;
}

// ─── WebSocket ───────────────────────────────────────────────────────────────

export interface WSMessage {
  type: 'new_email' | 'email_updated' | 'agent_action' | 'notification';
  payload: unknown;
}

export interface NotificationPayload {
  title: string;
  message: string;
  severity: 'info' | 'warning' | 'error' | 'success';
}
