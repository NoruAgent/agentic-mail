import { useState, useMemo } from 'react';
import { useEmails, type EmailFilters } from '@/hooks/useEmails';
import { useUpdateEmailStatus, useDeleteEmail } from '@/hooks/useEmails';
import EmailItem from './EmailItem';
import Button from '@/components/common/Button';
import Select from '@/components/common/Select';
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Archive,
  Eye,
  Loader2,
  MailOpen,
  Inbox,
} from 'lucide-react';

interface EmailListProps {
  filters?: EmailFilters;
  showFilters?: boolean;
  showBulkActions?: boolean;
}

export default function EmailList({
  filters: externalFilters,
  showFilters = true,
  showBulkActions = true,
}: EmailListProps) {
  const [statusFilter, setStatusFilter] = useState(externalFilters?.status ?? '');
  const [categoryFilter, setCategoryFilter] = useState(externalFilters?.category ?? '');
  const [priorityFilter, setPriorityFilter] = useState(externalFilters?.priority ?? '');
  const [offset, setOffset] = useState(0);
  const limit = 25;

  const filters: EmailFilters = {
    ...externalFilters,
    status: statusFilter || undefined,
    category: categoryFilter || undefined,
    priority: priorityFilter || undefined,
    limit,
    offset,
  };

  const { data, isLoading, error } = useEmails(filters);
  const updateStatus = useUpdateEmailStatus();
  const deleteEmail = useDeleteEmail();

  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const emails = useMemo(() => data?.data ?? [], [data]);
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    if (selectedIds.size === emails.length) {
      setSelectedIds(new Set());
    } else {
      setSelectedIds(new Set(emails.map((e) => e.id)));
    }
  };

  const bulkMarkRead = () => {
    selectedIds.forEach((id) => {
      updateStatus.mutate({ id, status: 'read' });
    });
    setSelectedIds(new Set());
  };

  const bulkArchive = () => {
    selectedIds.forEach((id) => {
      updateStatus.mutate({ id, status: 'archived' });
    });
    setSelectedIds(new Set());
  };

  const bulkDelete = () => {
    selectedIds.forEach((id) => {
      deleteEmail.mutate(id);
    });
    setSelectedIds(new Set());
  };

  return (
    <div className="bg-surface-50 rounded-xl border border-surface-200 overflow-hidden">
      {/* Filters */}
      {showFilters && (
        <div className="flex flex-wrap items-center gap-3 px-4 py-3 border-b border-surface-200">
          <Select
            options={[
              { label: 'All Status', value: '' },
              { label: 'Unread', value: 'unread' },
              { label: 'Read', value: 'read' },
              { label: 'Archived', value: 'archived' },
            ]}
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setOffset(0);
            }}
          />
          <Select
            options={[
              { label: 'All Categories', value: '' },
              { label: 'Work', value: 'work' },
              { label: 'Personal', value: 'personal' },
              { label: 'Finance', value: 'finance' },
              { label: 'Travel', value: 'travel' },
              { label: 'Social', value: 'social' },
              { label: 'Promotions', value: 'promotions' },
              { label: 'Updates', value: 'updates' },
              { label: 'Spam', value: 'spam' },
            ]}
            value={categoryFilter}
            onChange={(e) => {
              setCategoryFilter(e.target.value);
              setOffset(0);
            }}
          />
          <Select
            options={[
              { label: 'All Priority', value: '' },
              { label: 'Critical', value: 'critical' },
              { label: 'High', value: 'high' },
              { label: 'Normal', value: 'normal' },
              { label: 'Low', value: 'low' },
            ]}
            value={priorityFilter}
            onChange={(e) => {
              setPriorityFilter(e.target.value);
              setOffset(0);
            }}
          />
          <div className="ml-auto text-sm text-zinc-500">
            {total} email{total !== 1 ? 's' : ''}
          </div>
        </div>
      )}

      {/* Bulk actions */}
      {showBulkActions && selectedIds.size > 0 && (
        <div className="flex items-center gap-2 px-4 py-2 bg-brand-600/10 border-b border-surface-200">
          <span className="text-sm text-brand-400 font-medium">
            {selectedIds.size} selected
          </span>
          <div className="flex items-center gap-1 ml-auto">
            <Button size="sm" variant="ghost" onClick={bulkMarkRead} icon={<Eye size={14} />}>
              Mark Read
            </Button>
            <Button size="sm" variant="ghost" onClick={bulkArchive} icon={<Archive size={14} />}>
              Archive
            </Button>
            <Button size="sm" variant="danger" onClick={bulkDelete} icon={<Trash2 size={14} />}>
              Delete
            </Button>
          </div>
        </div>
      )}

      {/* Select all header */}
      {showBulkActions && emails.length > 0 && (
        <div className="flex items-center gap-3 px-4 py-2 border-b border-surface-200">
          <input
            type="checkbox"
            checked={selectedIds.size === emails.length && emails.length > 0}
            onChange={toggleAll}
            className="w-4 h-4 rounded border-surface-300 bg-surface-100 text-brand-600
              focus:ring-brand-500 focus:ring-offset-0 cursor-pointer"
            aria-label="Select all"
          />
          <span className="text-xs text-zinc-500">Select all</span>
        </div>
      )}

      {/* Loading */}
      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-zinc-500" />
        </div>
      )}

      {/* Error */}
      {error && (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <Inbox size={40} className="mb-3 opacity-50" />
          <p className="text-sm">Failed to load emails</p>
          <p className="text-xs text-zinc-600 mt-1">Please try again later</p>
        </div>
      )}

      {/* Email list */}
      {!isLoading && !error && emails.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
          <MailOpen size={40} className="mb-3 opacity-50" />
          <p className="text-sm">No emails found</p>
          <p className="text-xs text-zinc-600 mt-1">
            Try adjusting your filters
          </p>
        </div>
      )}

      {!isLoading && !error && emails.map((email) => (
        <EmailItem
          key={email.id}
          email={email}
          selected={selectedIds.has(email.id)}
          onSelect={showBulkActions ? toggleSelect : undefined}
        />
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
  );
}
