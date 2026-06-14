import { useState } from 'react';
import type { Rule, RuleCondition, RuleAction } from '@/types';
import { useCreateRule, useUpdateRule, useDeleteRule } from '@/hooks/useConfig';
import Button from '@/components/common/Button';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Badge from '@/components/common/Badge';
import Modal from '@/components/common/Modal';
import {
  Plus,
  Trash2,
  Edit2,
  ToggleLeft,
  ToggleRight,
  Save,
  X,
} from 'lucide-react';

interface RulesEditorProps {
  rules: Rule[];
}

const CONDITION_FIELDS = [
  { label: 'From', value: 'from' },
  { label: 'To', value: 'to' },
  { label: 'Subject', value: 'subject' },
  { label: 'Body', value: 'body' },
  { label: 'Category', value: 'category' },
  { label: 'Priority', value: 'priority' },
  { label: 'Has Attachments', value: 'has_attachments' },
];

const OPERATORS = [
  { label: 'contains', value: 'contains' },
  { label: 'equals', value: 'equals' },
  { label: 'starts with', value: 'starts_with' },
  { label: 'ends with', value: 'ends_with' },
  { label: 'regex', value: 'regex' },
];

const ACTION_TYPES = [
  { label: 'Set Status', value: 'set_status' },
  { label: 'Set Category', value: 'set_category' },
  { label: 'Set Priority', value: 'set_priority' },
  { label: 'Add Label', value: 'add_label' },
  { label: 'Forward', value: 'forward' },
  { label: 'Auto Reply', value: 'auto_reply' },
  { label: 'Archive', value: 'archive' },
  { label: 'Delete', value: 'delete' },
];

interface RuleFormData {
  name: string;
  description: string;
  enabled: boolean;
  priority: number;
  conditions: RuleCondition[];
  condition_match: 'all' | 'any';
  actions: RuleAction[];
}

const emptyForm: RuleFormData = {
  name: '',
  description: '',
  enabled: true,
  priority: 0,
  conditions: [{ field: 'from', operator: 'contains', value: '' }],
  condition_match: 'all',
  actions: [{ type: 'set_category', value: '' }],
};

export default function RulesEditor({ rules }: RulesEditorProps) {
  const createRule = useCreateRule();
  const updateRule = useUpdateRule();
  const deleteRule = useDeleteRule();

  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState<RuleFormData>(emptyForm);

  const openCreate = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (rule: Rule) => {
    setEditingId(rule.id);
    setForm({
      name: rule.name,
      description: rule.description ?? '',
      enabled: rule.enabled,
      priority: rule.priority,
      conditions: rule.conditions.length > 0
        ? rule.conditions
        : [{ field: 'from', operator: 'contains', value: '' }],
      condition_match: rule.condition_match,
      actions: rule.actions.length > 0
        ? rule.actions
        : [{ type: 'set_category', value: '' }],
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;

    try {
      if (editingId) {
        await updateRule.mutateAsync({ id: editingId, ...form });
      } else {
        await createRule.mutateAsync(form);
      }
      setShowModal(false);
    } catch {
      // Error handled
    }
  };

  const addCondition = () => {
    setForm((f) => ({
      ...f,
      conditions: [...f.conditions, { field: 'from', operator: 'contains', value: '' }],
    }));
  };

  const removeCondition = (index: number) => {
    setForm((f) => ({
      ...f,
      conditions: f.conditions.filter((_, i) => i !== index),
    }));
  };

  const updateCondition = (index: number, patch: Partial<RuleCondition>) => {
    setForm((f) => ({
      ...f,
      conditions: f.conditions.map((c, i) => (i === index ? { ...c, ...patch } : c)),
    }));
  };

  const addAction = () => {
    setForm((f) => ({
      ...f,
      actions: [...f.actions, { type: 'set_category', value: '' }],
    }));
  };

  const removeAction = (index: number) => {
    setForm((f) => ({
      ...f,
      actions: f.actions.filter((_, i) => i !== index),
    }));
  };

  const updateAction = (index: number, patch: Partial<RuleAction>) => {
    setForm((f) => ({
      ...f,
      actions: f.actions.map((a, i) => (i === index ? { ...a, ...patch } : a)),
    }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-lg font-semibold text-zinc-100">Automation Rules</h2>
        <Button variant="primary" size="sm" onClick={openCreate} icon={<Plus size={14} />}>
          New Rule
        </Button>
      </div>

      {rules.length === 0 && (
        <div className="text-center py-12 text-zinc-500 bg-surface-50 rounded-xl border border-surface-200">
          <p className="text-sm">No rules configured</p>
          <p className="text-xs text-zinc-600 mt-1">Create rules to automate email processing</p>
        </div>
      )}

      <div className="space-y-2">
        {rules.map((rule) => (
          <div
            key={rule.id}
            className={`bg-surface-50 border border-surface-200 rounded-xl p-4
              ${!rule.enabled ? 'opacity-60' : ''}`}
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button
                  onClick={() =>
                    updateRule.mutate({
                      id: rule.id,
                      enabled: !rule.enabled,
                    })
                  }
                  className="text-zinc-400 hover:text-zinc-200 cursor-pointer"
                >
                  {rule.enabled ? (
                    <ToggleRight size={24} className="text-brand-400" />
                  ) : (
                    <ToggleLeft size={24} />
                  )}
                </button>
                <div>
                  <h3 className="text-sm font-medium text-zinc-200">
                    {rule.name}
                  </h3>
                  {rule.description && (
                    <p className="text-xs text-zinc-500">{rule.description}</p>
                  )}
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="default">
                  {rule.conditions.length} condition{rule.conditions.length !== 1 ? 's' : ''}
                </Badge>
                <Badge variant="default">
                  {rule.actions.length} action{rule.actions.length !== 1 ? 's' : ''}
                </Badge>
                {rule.match_count > 0 && (
                  <Badge variant="info">
                    {rule.match_count} matched
                  </Badge>
                )}
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => openEdit(rule)}
                  icon={<Edit2 size={14} />}
                />
                <Button
                  size="sm"
                  variant="danger"
                  onClick={() => deleteRule.mutate(rule.id)}
                  icon={<Trash2 size={14} />}
                />
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create/Edit Modal */}
      <Modal
        open={showModal}
        onClose={() => setShowModal(false)}
        title={editingId ? 'Edit Rule' : 'Create Rule'}
        size="lg"
      >
        <div className="p-6 space-y-5">
          <Input
            label="Rule Name"
            value={form.name}
            onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
            placeholder="e.g., Auto-archive newsletters"
          />
          <Input
            label="Description (optional)"
            value={form.description}
            onChange={(e) =>
              setForm((f) => ({ ...f, description: e.target.value }))
            }
            placeholder="Brief description of what this rule does"
          />
          <Input
            label="Priority (higher = runs first)"
            type="number"
            value={String(form.priority)}
            onChange={(e) =>
              setForm((f) => ({ ...f, priority: Number(e.target.value) }))
            }
          />

          {/* Conditions */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-zinc-300">Conditions</h3>
              <div className="flex items-center gap-2">
                <span className="text-xs text-zinc-500">Match:</span>
                <button
                  onClick={() =>
                    setForm((f) => ({
                      ...f,
                      condition_match: f.condition_match === 'all' ? 'any' : 'all',
                    }))
                  }
                  className="text-xs text-brand-400 hover:text-brand-300 cursor-pointer font-medium"
                >
                  {form.condition_match === 'all' ? 'All' : 'Any'}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              {form.conditions.map((cond, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Select
                    options={CONDITION_FIELDS}
                    value={cond.field}
                    onChange={(e) =>
                      updateCondition(i, { field: e.target.value })
                    }
                  />
                  <Select
                    options={OPERATORS}
                    value={cond.operator}
                    onChange={(e) =>
                      updateCondition(i, {
                        operator: e.target.value as RuleCondition['operator'],
                      })
                    }
                  />
                  <input
                    value={typeof cond.value === 'string' ? cond.value : ''}
                    onChange={(e) =>
                      updateCondition(i, { value: e.target.value })
                    }
                    placeholder="Value"
                    className="flex-1 h-9 rounded-lg bg-surface-100 border border-surface-300 text-zinc-100
                      text-sm px-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  {form.conditions.length > 1 && (
                    <button
                      onClick={() => removeCondition(i)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={addCondition}
              className="mt-2"
              icon={<Plus size={12} />}
            >
              Add condition
            </Button>
          </div>

          {/* Actions */}
          <div>
            <h3 className="text-sm font-medium text-zinc-300 mb-2">Actions</h3>
            <div className="space-y-2">
              {form.actions.map((action, i) => (
                <div key={i} className="flex items-center gap-2">
                  <Select
                    options={ACTION_TYPES}
                    value={action.type}
                    onChange={(e) =>
                      updateAction(i, {
                        type: e.target.value as RuleAction['type'],
                      })
                    }
                  />
                  <input
                    value={action.value}
                    onChange={(e) =>
                      updateAction(i, { value: e.target.value })
                    }
                    placeholder="Value"
                    className="flex-1 h-9 rounded-lg bg-surface-100 border border-surface-300 text-zinc-100
                      text-sm px-3 focus:outline-none focus:ring-2 focus:ring-brand-500"
                  />
                  {form.actions.length > 1 && (
                    <button
                      onClick={() => removeAction(i)}
                      className="p-1.5 text-zinc-500 hover:text-red-400 cursor-pointer"
                    >
                      <X size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
            <Button
              size="sm"
              variant="ghost"
              onClick={addAction}
              className="mt-2"
              icon={<Plus size={12} />}
            >
              Add action
            </Button>
          </div>

          {/* Save */}
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setShowModal(false)}>
              Cancel
            </Button>
            <Button
              variant="primary"
              onClick={handleSave}
              loading={createRule.isPending || updateRule.isPending}
              icon={<Save size={14} />}
              disabled={!form.name.trim()}
            >
              {editingId ? 'Update' : 'Create'} Rule
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
