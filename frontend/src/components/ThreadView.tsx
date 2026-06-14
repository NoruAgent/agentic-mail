import { useEmailThread } from '@/hooks/useEmails';
import { formatAddress, getInitials } from '@/utils/formatAddress';
import { timeAgo } from '@/utils/formatDate';
import Badge, { getPriorityVariant } from '@/components/common/Badge';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';

interface ThreadViewProps {
  threadId: string;
  currentEmailId?: string;
}

export default function ThreadView({ threadId, currentEmailId }: ThreadViewProps) {
  const { data: emails, isLoading, error } = useEmailThread(threadId);
  const navigate = useNavigate();

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 size={20} className="animate-spin text-zinc-500" />
      </div>
    );
  }

  if (error || !emails || emails.length === 0) {
    return null;
  }

  return (
    <div className="space-y-3">
      {emails.map((email, index) => {
        const isCurrent = email.id === currentEmailId;
        return (
          <div
            key={email.id}
            className={`relative flex gap-3 ${
              isCurrent ? '' : 'cursor-pointer'
            }`}
            onClick={() => {
              if (!isCurrent) navigate(`/emails/${email.id}`);
            }}
          >
            {/* Timeline line */}
            {index < emails.length - 1 && (
              <div className="absolute left-[18px] top-10 bottom-0 w-px bg-surface-300" />
            )}

            {/* Avatar */}
            <div
              className={`w-9 h-9 rounded-full flex items-center justify-center flex-shrink-0 text-xs font-semibold z-10
                ${isCurrent ? 'bg-brand-600/20 text-brand-400 ring-2 ring-brand-500/30' : 'bg-surface-200 text-zinc-400'}`}
            >
              {getInitials(email.from)}
            </div>

            {/* Content */}
            <div
              className={`flex-1 rounded-lg border p-4 transition-colors
                ${isCurrent
                  ? 'bg-brand-600/5 border-brand-600/20'
                  : 'bg-surface-50 border-surface-200 hover:border-surface-300'}`}
            >
              <div className="flex items-center justify-between mb-1">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-zinc-200">
                    {formatAddress(email.from)}
                  </span>
                  {email.priority !== 'normal' && (
                    <Badge variant={getPriorityVariant(email.priority)}>
                      {email.priority}
                    </Badge>
                  )}
                </div>
                <span className="text-xs text-zinc-500">{timeAgo(email.date)}</span>
              </div>
              <p className="text-sm text-zinc-400 mb-1">{email.subject}</p>
              <p className="text-xs text-zinc-500 line-clamp-2">
                {email.body_text}
              </p>
              {email.ai_summary && (
                <div className="mt-2 pt-2 border-t border-surface-200">
                  <p className="text-xs text-brand-400">AI: {email.ai_summary}</p>
                </div>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
