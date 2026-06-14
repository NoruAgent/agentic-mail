import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useThreads, useUpdateThreadStatus, type ThreadFilters } from '@/hooks/useThreads';
import Badge, { getStatusVariant, getCategoryVariant } from '@/components/common/Badge';
import Select from '@/components/common/Select';
import { timeAgo } from '@/utils/formatDate';
import { formatAddress } from '@/utils/formatAddress';
import {
  MessageSquare,
  Loader2,
  ChevronLeft,
  ChevronRight,
  Archive,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import Button from '@/components/common/Button';

export default function Threads() {
  const navigate = useNavigate();
  const [statusFilter, setStatusFilter] = useState('');
  const [offset, setOffset] = useState(0);
  const limit = 25;

  const filters: ThreadFilters = {
    status: statusFilter || undefined,
    limit,
    offset,
  };

  const { data, isLoading, error } = useThreads(filters);
  const updateStatus = useUpdateThreadStatus();

  const threads = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Threads</h1>
        <p className="text-sm text-zinc-500 mt-1">Conversation threads</p>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-3">
        <Select
          options={[
            { label: 'All Status', value: '' },
            { label: 'Active', value: 'active' },
            { label: 'Waiting', value: 'waiting' },
            { label: 'Resolved', value: 'resolved' },
            { label: 'Archived', value: 'archived' },
          ]}
          value={statusFilter}
          onChange={(e) => {
            setStatusFilter(e.target.value);
            setOffset(0);
          }}
        />
        <span className="text-sm text-zinc-500 ml-auto">
          {total} thread{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Thread list */}
      <div className="bg-surface-50 rounded-xl border border-surface-200 overflow-hidden">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-zinc-500" />
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <MessageSquare size={40} className="mb-3 opacity-50" />
            <p className="text-sm">Failed to load threads</p>
          </div>
        )}

        {!isLoading && !error && threads.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <MessageSquare size={40} className="mb-3 opacity-50" />
            <p className="text-sm">No threads found</p>
          </div>
        )}

        {!isLoading &&
          !error &&
          threads.map((thread) => (
            <div
              key={thread.id}
              className="flex items-center gap-4 px-4 py-4 border-b border-surface-200 cursor-pointer hover:bg-surface-100 transition-colors"
              onClick={() => navigate(`/emails/${thread.id}`)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  navigate(`/emails/${thread.id}`);
                }
              }}
            >
              {/* Icon */}
              <div
                className={`w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
                  ${thread.has_unread ? 'bg-brand-600/20 text-brand-400' : 'bg-surface-200 text-zinc-400'}`}
              >
                <MessageSquare size={18} />
              </div>

              {/* Content */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <span
                    className={`text-sm truncate ${
                      thread.has_unread ? 'font-semibold text-zinc-100' : 'text-zinc-300'
                    }`}
                  >
                    {thread.subject}
                  </span>
                  <Badge variant={getStatusVariant(thread.status)}>
                    {thread.status}
                  </Badge>
                  {thread.category && (
                    <Badge variant={getCategoryVariant(thread.category)}>
                      {thread.category}
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-zinc-500 truncate">{thread.snippet}</p>
                <div className="flex items-center gap-3 mt-1 text-xs text-zinc-500">
                  <span>
                    {thread.participants.map(formatAddress).join(', ')}
                  </span>
                  <span>•</span>
                  <span>
                    {thread.email_count} message{thread.email_count !== 1 ? 's' : ''}
                  </span>
                </div>
              </div>

              {/* Time + actions */}
              <div className="flex flex-col items-end gap-2 flex-shrink-0">
                <span className="text-xs text-zinc-500">
                  {timeAgo(thread.last_activity)}
                </span>
                <div className="flex items-center gap-1">
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateStatus.mutate({
                        id: thread.id,
                        status: 'resolved',
                      });
                    }}
                    icon={<CheckCircle2 size={14} />}
                    title="Mark resolved"
                  />
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={(e) => {
                      e.stopPropagation();
                      updateStatus.mutate({
                        id: thread.id,
                        status: 'archived',
                      });
                    }}
                    icon={<Archive size={14} />}
                    title="Archive"
                  />
                </div>
              </div>
            </div>
          ))}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-surface-200">
            <span className="text-sm text-zinc-500">
              Page {currentPage} of {totalPages}
            </span>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                disabled={offset === 0}
                onClick={() => setOffset(Math.max(0, offset - limit))}
                icon={<ChevronLeft size={16} />}
              />
              <Button
                size="sm"
                variant="ghost"
                disabled={offset + limit >= total}
                onClick={() => setOffset(offset + limit)}
                icon={<ChevronRight size={16} />}
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
