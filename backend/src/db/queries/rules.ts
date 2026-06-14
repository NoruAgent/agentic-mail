import { getDb } from '../connection.js';
import type { Rule, RuleCondition, RuleAction } from '../../types/index.js';

interface CreateRuleInput {
  name: string;
  description?: string;
  conditions: RuleCondition[];
  actions: RuleAction[];
  is_active?: boolean;
  priority?: number;
}

export function insertRule(id: string, input: CreateRuleInput): Rule {
  const db = getDb();
  const now = new Date().toISOString();

  const rule: Rule = {
    id,
    name: input.name,
    description: input.description ?? null,
    conditions_json: JSON.stringify(input.conditions),
    actions_json: JSON.stringify(input.actions),
    is_active: input.is_active ?? true,
    priority: input.priority ?? 0,
    match_count: 0,
    created_at: now,
    updated_at: now,
  };

  db.prepare(`
    INSERT INTO rules (id, name, description, conditions_json, actions_json, is_active, priority, match_count, created_at, updated_at)
    VALUES (@id, @name, @description, @conditions_json, @actions_json, @is_active, @priority, @match_count, @created_at, @updated_at)
  `).run({ ...rule, is_active: rule.is_active ? 1 : 0 });

  return rule;
}

export function getRuleById(id: string): Rule | null {
  const db = getDb();
  const row = db.prepare('SELECT * FROM rules WHERE id = ?').get(id) as Rule | undefined;
  return row ?? null;
}

export function listRules(): Rule[] {
  const db = getDb();
  return db.prepare('SELECT * FROM rules ORDER BY priority DESC, created_at DESC').all() as Rule[];
}

export function updateRule(id: string, updates: Partial<CreateRuleInput>): Rule | null {
  const db = getDb();
  const existing = getRuleById(id);
  if (!existing) return null;

  const now = new Date().toISOString();
  const merged = {
    name: updates.name ?? existing.name,
    description: updates.description ?? existing.description,
    conditions_json: updates.conditions ? JSON.stringify(updates.conditions) : existing.conditions_json,
    actions_json: updates.actions ? JSON.stringify(updates.actions) : existing.actions_json,
    is_active: updates.is_active !== undefined ? (updates.is_active ? 1 : 0) : existing.is_active ? 1 : 0,
    priority: updates.priority ?? existing.priority,
    updated_at: now,
  };

  db.prepare(
    `UPDATE rules SET name=@name, description=@description, conditions_json=@conditions_json,
     actions_json=@actions_json, is_active=@is_active, priority=@priority, updated_at=@updated_at WHERE id=@id`,
  ).run({ id, ...merged });

  return getRuleById(id);
}

export function deleteRule(id: string): boolean {
  const db = getDb();
  const result = db.prepare('DELETE FROM rules WHERE id = ?').run(id);
  return result.changes > 0;
}

export function incrementMatchCount(id: string): void {
  const db = getDb();
  db.prepare('UPDATE rules SET match_count = match_count + 1, updated_at = datetime("now") WHERE id = ?').run(id);
}

// ─── Match rules against an email ────────────────────────────────────

export function matchRules(email: {
  from_address: string;
  to_address: string;
  subject: string;
  body_text: string | null;
}): { rule: Rule; actions: RuleAction[] }[] {
  const db = getDb();
  const activeRules = db
    .prepare('SELECT * FROM rules WHERE is_active = 1 ORDER BY priority DESC')
    .all() as Rule[];

  const matches: { rule: Rule; actions: RuleAction[] }[] = [];

  for (const rule of activeRules) {
    const conditions: RuleCondition[] = JSON.parse(rule.conditions_json);
    const actions: RuleAction[] = JSON.parse(rule.actions_json);

    let allMatch = true;
    for (const cond of conditions) {
      const fieldValue = getFieldValue(email, cond.field);
      if (!fieldValue || !matchesCondition(fieldValue, cond.operator, cond.value)) {
        allMatch = false;
        break;
      }
    }

    if (allMatch) {
      matches.push({ rule, actions });
    }
  }

  return matches;
}

function getFieldValue(
  email: { from_address: string; to_address: string; subject: string; body_text: string | null },
  field: string,
): string {
  switch (field) {
    case 'from':
      return email.from_address;
    case 'to':
      return email.to_address;
    case 'subject':
      return email.subject;
    case 'body':
      return email.body_text ?? '';
    default:
      return '';
  }
}

function matchesCondition(fieldValue: string, operator: string, value: string): boolean {
  const lowerField = fieldValue.toLowerCase();
  const lowerValue = value.toLowerCase();

  switch (operator) {
    case 'contains':
      return lowerField.includes(lowerValue);
    case 'equals':
      return lowerField === lowerValue;
    case 'starts_with':
      return lowerField.startsWith(lowerValue);
    case 'ends_with':
      return lowerField.endsWith(lowerValue);
    case 'regex':
      try {
        return new RegExp(value, 'i').test(fieldValue);
      } catch {
        return false;
      }
    default:
      return false;
  }
}
