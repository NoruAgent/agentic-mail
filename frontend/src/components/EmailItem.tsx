import { useNavigate } from 'react-router-dom';
import { formatAddress } from '@/utils/formatAddress';
import { timeAgo } from '@/utils/formatDate';
import { truncate } from '@/utils/truncate';
import Badge, { getPriorityVariant, getCategoryVariant } from '@/components/common/Badge';
import type { Email } from '@/types';
import { Paperclip, Sparkles } from 'lucide-react';

interface EmailItemProps {
  email: Email;
  selected?: boolean;
  onSelect?: (id: string) => void;
}

export default function EmailItem({ email, selected, onSelect }: EmailItemProps) {
  const navigate = useNavigate();

  return (
    <div
      className={`flex items-center gap-3 px-4 py-3 border-b border-surface-200 cursor-pointer
        transition-colors group
        ${selected ? 'bg-brand-600/10 border-l-2 border-l-brand-500' : 'hover:bg-surface-50'}
        ${email.status === 'unread' ? 'bg-surface-50/50' : ''}`}
      onClick={() => navigate(`/emails/${email.id}`)}
      role="row"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          navigate(`/emails/${email.id}`);
        }
      }}
      aria-label={`Email from ${formatAddress(email.from)}: ${email.subject}`}
    >
      {/* Checkbox */}
      {onSelect && (
        <input
          type="checkbox"
          checked={selected}
          onChange={(e) => {
            e.stopPropagation();
            onSelect(email.id);
          }}
          onClick={(e) => e.stopPropagation()}
          className="w-4 h-4 rounded border-surface-300 bg-surface-100 text-brand-600
            focus:ring-brand-500 focus:ring-offset-0 cursor-pointer"
          aria-label={`Select email ${email.subject}`}
        />
      )}

      {/* Unread indicator */}
      <div className="w-2 flex-shrink-0">
        {email.status === 'unread' && (
          <div className="w-2 h-2 rounded-full bg-brand-500" />
        )}
      </div>

      {/* Avatar */}
      <div
        className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold
          ${email.status === 'unread' ? 'bg-brand-600/20 text-brand-400' : 'bg-surface-200 text-zinc-400'}`}
      >
        {formatAddress(email.from).slice(0, 2).toUpperCase()}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <span
            className={`text-sm truncate ${
              email.status === 'unread' ? 'font-semibold text-zinc-100' : 'text-zinc-300'
            }`}
          >
            {formatAddress(email.from)}
          </span>
          {email.has_attachments && (
            <Paperclip size={12} className="text-zinc-500 flex-shrink-0" />
          )}
          {email.ai_summary && (
            <Sparkles size={12} className="text-brand-400 flex-shrink-0" />
          )}
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`text-sm truncate ${
              email.status === 'unread' ? 'font-medium text-zinc-200' : 'text-zinc-400'
            }`}
          >
            {truncate(email.subject, 60)}
          </span>
        </div>
        <p className="text-xs text-zinc-500 truncate mt-0.5">
          {truncate(email.body_text, 100)}
        </p>
      </div>

      {/* Badges & time */}
      <div className="flex flex-col items-end gap-1.5 flex-shrink-0 ml-2">
        <span className="text-xs text-zinc-500 whitespace-nowrap">
          {timeAgo(email.date)}
        </span>
        <div className="flex items-center gap-1">
          {email.priority !== 'normal' && (
            <Badge variant={getPriorityVariant(email.priority)}>
              {email.priority}
            </Badge>
          )}
          {email.category !== 'inbox' && email.category !== 'other' && (
            <Badge variant={getCategoryVariant(email.category)}>
              {email.category}
            </Badge>
          )}
        </div>
      </div>
    </div>
  );
}
