import { useState } from 'react';
import { useLogs } from '@/hooks/useStats';
import AgentLog from '@/components/AgentLog';
import Input from '@/components/common/Input';
import Select from '@/components/common/Select';
import Button from '@/components/common/Button';
import { Loader2, ChevronLeft, ChevronRight, ScrollText } from 'lucide-react';
import type { AgentLog as AgentLogType } from '@/types';

export default function AgentLogs() {
  const [actionFilter, setActionFilter] = useState('');
  const [emailFilter, setEmailFilter] = useState('');
  const [offset, setOffset] = useState(0);
  const limit = 50;

  const { data, isLoading, error } = useLogs({
    action: actionFilter || undefined,
    email: emailFilter || undefined,
    limit,
    offset,
  });

  const logs: AgentLogType[] = (data as { data?: AgentLogType[] })?.data ?? [];
  const total = (data as { total?: number })?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Agent Logs</h1>
        <p className="text-sm text-zinc-500 mt-1">
          AI agent decision timeline and activity log
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap items-end gap-3">
        <Select
          options={[
            { label: 'All Actions', value: '' },
            { label: 'Analyze', value: 'analyze' },
            { label: 'Categorize', value: 'categorize' },
            { label: 'Draft', value: 'draft' },
            { label: 'Reply', value: 'reply' },
            { label: 'Archive', value: 'archive' },
            { label: 'Delete', value: 'delete' },
            { label: 'Extract', value: 'extract' },
            { label: 'Flag', value: 'flag' },
          ]}
          value={actionFilter}
          onChange={(e) => {
            setActionFilter(e.target.value);
            setOffset(0);
          }}
        />
        <div className="w-60">
          <Input
            placeholder="Filter by email ID..."
            value={emailFilter}
            onChange={(e) => {
              setEmailFilter(e.target.value);
              setOffset(0);
            }}
          />
        </div>
        <span className="text-sm text-zinc-500 ml-auto">
          {total} log{total !== 1 ? 's' : ''}
        </span>
      </div>

      {/* Logs */}
      <div className="bg-surface-50 rounded-xl border border-surface-200 p-5">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-zinc-500" />
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <ScrollText size={40} className="mb-3 opacity-50" />
            <p className="text-sm">Failed to load logs</p>
          </div>
        )}

        {!isLoading && !error && logs.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <ScrollText size={40} className="mb-3 opacity-50" />
            <p className="text-sm">No logs found</p>
            <p className="text-xs text-zinc-600 mt-1">
              Agent activity will appear here
            </p>
          </div>
        )}

        {!isLoading && !error && <AgentLog logs={logs} />}

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-surface-200">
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
