import { useRules } from '@/hooks/useConfig';
import RulesEditor from '@/components/RulesEditor';
import type { Rule } from '@/types';
import { Loader2 } from 'lucide-react';

export default function Rules() {
  const { data, isLoading, error } = useRules();
  const rules: Rule[] = (data as { data?: Rule[] })?.data ?? (Array.isArray(data) ? data : []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Rules</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Automate email processing with custom rules
        </p>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-zinc-500" />
        </div>
      )}

      {error && (
        <div className="text-center py-20 text-zinc-500">
          <p className="text-sm">Failed to load rules</p>
        </div>
      )}

      {!isLoading && !error && <RulesEditor rules={rules} />}
    </div>
  );
}
