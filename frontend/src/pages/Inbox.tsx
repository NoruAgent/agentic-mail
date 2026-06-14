import { useSearchParams } from 'react-router-dom';
import EmailList from '@/components/EmailList';

export default function Inbox() {
  const [searchParams] = useSearchParams();
  const search = searchParams.get('search') ?? undefined;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Inbox</h1>
        <p className="text-sm text-zinc-500 mt-1">
          {search ? `Search results for "${search}"` : 'All incoming emails'}
        </p>
      </div>

      <EmailList
        filters={search ? { from: search } : undefined}
        showFilters={true}
        showBulkActions={true}
      />
    </div>
  );
}
