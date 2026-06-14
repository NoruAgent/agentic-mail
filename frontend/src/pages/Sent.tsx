import { useEmails } from '@/hooks/useEmails';
import EmailItem from '@/components/EmailItem';
import Button from '@/components/common/Button';
import { Send, Loader2, ChevronLeft, ChevronRight } from 'lucide-react';
import { useState } from 'react';

export default function Sent() {
  const [offset, setOffset] = useState(0);
  const limit = 25;

  const { data, isLoading, error } = useEmails({
    status: 'read',
    limit,
    offset,
    sort: 'date_desc',
  });

  const emails = data?.data ?? [];
  const total = data?.total ?? 0;
  const totalPages = Math.ceil(total / limit);
  const currentPage = Math.floor(offset / limit) + 1;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Sent</h1>
        <p className="text-sm text-zinc-500 mt-1">Sent email tracking</p>
      </div>

      <div className="bg-surface-50 rounded-xl border border-surface-200 overflow-hidden">
        {isLoading && (
          <div className="flex items-center justify-center py-20">
            <Loader2 size={24} className="animate-spin text-zinc-500" />
          </div>
        )}

        {error && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <Send size={40} className="mb-3 opacity-50" />
            <p className="text-sm">Failed to load sent emails</p>
          </div>
        )}

        {!isLoading && !error && emails.length === 0 && (
          <div className="flex flex-col items-center justify-center py-20 text-zinc-500">
            <Send size={40} className="mb-3 opacity-50" />
            <p className="text-sm">No sent emails</p>
            <p className="text-xs text-zinc-600 mt-1">
              Emails you send will appear here
            </p>
          </div>
        )}

        {!isLoading &&
          !error &&
          emails.map((email) => <EmailItem key={email.id} email={email} />)}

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
