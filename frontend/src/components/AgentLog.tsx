import type { AgentLog as AgentLogType } from '@/types';
import { timeAgo } from '@/utils/formatDate';
import Badge from '@/components/common/Badge';
import {
  Brain,
  Sparkles,
  Mail,
  Archive,
  Tag,
  AlertTriangle,
  Reply,
  Trash2,
  FileText,
} from 'lucide-react';

interface AgentLogProps {
  logs: AgentLogType[];
}

function getActionIcon(action: string) {
  switch (action.toLowerCase()) {
    case 'analyze':
    case 'analysis':
      return <Brain size={14} />;
    case 'categorize':
    case 'category':
      return <Tag size={14} />;
    case 'reply':
    case 'draft':
      return <Reply size={14} />;
    case 'archive':
      return <Archive size={14} />;
    case 'delete':
      return <Trash2 size={14} />;
    case 'priority':
    case 'flag':
      return <AlertTriangle size={14} />;
    case 'extract':
      return <FileText size={14} />;
    case 'send':
      return <Mail size={14} />;
    default:
      return <Sparkles size={14} />;
  }
}

function getActionVariant(action: string): 'primary' | 'success' | 'warning' | 'danger' | 'info' | 'purple' | 'default' {
  switch (action.toLowerCase()) {
    case 'analyze':
    case 'analysis':
      return 'primary';
    case 'categorize':
    case 'category':
      return 'info';
    case 'reply':
    case 'draft':
      return 'purple';
    case 'archive':
      return 'success';
    case 'delete':
      return 'danger';
    case 'priority':
    case 'flag':
      return 'warning';
    default:
      return 'default';
  }
}

export default function AgentLog({ logs }: AgentLogProps) {
  if (logs.length === 0) {
    return (
      <div className="text-center py-12 text-zinc-500">
        <Sparkles size={32} className="mx-auto mb-2 opacity-50" />
        <p className="text-sm">No agent activity yet</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {logs.map((log, index) => (
        <div key={log.id} className="relative flex gap-3">
          {/* Timeline line */}
          {index < logs.length - 1 && (
            <div className="absolute left-[18px] top-10 bottom-0 w-px bg-surface-300" />
          )}

          {/* Icon */}
          <div className="w-9 h-9 rounded-full bg-surface-200 flex items-center justify-center flex-shrink-0 text-zinc-400 z-10">
            {getActionIcon(log.action)}
          </div>

          {/* Content */}
          <div className="flex-1 bg-surface-50 border border-surface-200 rounded-lg p-4">
            <div className="flex items-center justify-between mb-1">
              <div className="flex items-center gap-2">
                <Badge variant={getActionVariant(log.action)}>
                  {log.action}
                </Badge>
                {log.confidence > 0 && (
                  <span className="text-xs text-zinc-500">
                    {Math.round(log.confidence * 100)}% confidence
                  </span>
                )}
              </div>
              <span className="text-xs text-zinc-500">{timeAgo(log.created_at)}</span>
            </div>
            <p className="text-sm text-zinc-300">{log.details}</p>
            {log.reasoning && (
              <p className="text-xs text-zinc-500 mt-1">
                Reasoning: {log.reasoning}
              </p>
            )}
            {log.result && (
              <p className="text-xs text-zinc-400 mt-1">
                Result: {log.result}
              </p>
            )}
            {log.email_id && (
              <p className="text-xs text-zinc-600 mt-1 font-mono">
                Email: {log.email_id}
              </p>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
