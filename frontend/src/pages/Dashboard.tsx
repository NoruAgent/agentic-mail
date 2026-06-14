import { useStatsOverview, useVolumeStats, useCategoryStats, usePriorityStats, useLogs } from '@/hooks/useStats';
import { useEmails } from '@/hooks/useEmails';
import StatCard from '@/components/StatCard';
import VolumeChart from '@/components/Charts/VolumeChart';
import CategoryChart from '@/components/Charts/CategoryChart';
import PriorityChart from '@/components/Charts/PriorityChart';
import EmailItem from '@/components/EmailItem';
import AgentLog from '@/components/AgentLog';
import {
  Mail,
  Inbox,
  MessageSquare,
  Zap,
  Clock,
  AlertTriangle,
  Brain,
  TrendingUp,
  Loader2,
} from 'lucide-react';
import type { AgentLog as AgentLogType } from '@/types';

export default function Dashboard() {
  const { data: overview, isLoading: overviewLoading } = useStatsOverview();
  const { data: volumeData, isLoading: volumeLoading } = useVolumeStats(7);
  const { data: categoryData, isLoading: categoryLoading } = useCategoryStats();
  const { data: priorityData, isLoading: priorityLoading } = usePriorityStats();
  const { data: recentEmails, isLoading: emailsLoading } = useEmails({ limit: 5, sort: 'date_desc' });
  const { data: logsData, isLoading: logsLoading } = useLogs({ limit: 5 });

  const logs = (logsData as { data?: AgentLogType[] })?.data ?? [];

  if (overviewLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 size={24} className="animate-spin text-zinc-500" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-zinc-100">Dashboard</h1>
        <p className="text-sm text-zinc-500 mt-1">
          Overview of your email management system
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Emails"
          value={overview?.total_emails ?? 0}
          icon={<Mail size={18} />}
          variant="primary"
        />
        <StatCard
          label="Unread"
          value={overview?.unread_count ?? 0}
          icon={<Inbox size={18} />}
          variant="warning"
        />
        <StatCard
          label="Active Threads"
          value={overview?.active_threads ?? 0}
          icon={<MessageSquare size={18} />}
          variant="success"
        />
        <StatCard
          label="Agent Actions Today"
          value={overview?.agent_actions_today ?? 0}
          icon={<Zap size={18} />}
          variant="default"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Emails Today"
          value={overview?.emails_today ?? 0}
          icon={<TrendingUp size={18} />}
          variant="default"
        />
        <StatCard
          label="Avg Response Time"
          value={overview?.avg_response_time ?? '—'}
          icon={<Clock size={18} />}
          variant="default"
        />
        <StatCard
          label="Critical Pending"
          value={overview?.critical_pending ?? 0}
          icon={<AlertTriangle size={18} />}
          variant="danger"
        />
        <StatCard
          label="AI Accuracy"
          value={overview ? `${Math.round(overview.ai_accuracy * 100)}%` : '—'}
          icon={<Brain size={18} />}
          variant="primary"
        />
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {volumeLoading ? (
          <div className="bg-surface-50 rounded-xl border border-surface-200 h-80 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin text-zinc-500" />
          </div>
        ) : (
          volumeData && <VolumeChart data={volumeData} />
        )}
        {categoryLoading ? (
          <div className="bg-surface-50 rounded-xl border border-surface-200 h-80 flex items-center justify-center">
            <Loader2 size={20} className="animate-spin text-zinc-500" />
          </div>
        ) : (
          categoryData && <CategoryChart data={categoryData} />
        )}
      </div>

      {priorityLoading ? (
        <div className="bg-surface-50 rounded-xl border border-surface-200 h-80 flex items-center justify-center">
          <Loader2 size={20} className="animate-spin text-zinc-500" />
        </div>
      ) : (
        priorityData && <PriorityChart data={priorityData} />
      )}

      {/* Recent emails + activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Recent Emails */}
        <div className="bg-surface-50 rounded-xl border border-surface-200 overflow-hidden">
          <div className="px-4 py-3 border-b border-surface-200">
            <h3 className="text-sm font-medium text-zinc-300">Recent Emails</h3>
          </div>
          {emailsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-zinc-500" />
            </div>
          ) : recentEmails?.data && recentEmails.data.length > 0 ? (
            recentEmails.data.map((email) => (
              <EmailItem key={email.id} email={email} />
            ))
          ) : (
            <div className="text-center py-12 text-zinc-500">
              <p className="text-sm">No recent emails</p>
            </div>
          )}
        </div>

        {/* Recent Agent Activity */}
        <div className="bg-surface-50 rounded-xl border border-surface-200 p-4">
          <h3 className="text-sm font-medium text-zinc-300 mb-4">
            Recent Agent Activity
          </h3>
          {logsLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 size={20} className="animate-spin text-zinc-500" />
            </div>
          ) : (
            <AgentLog logs={logs} />
          )}
        </div>
      </div>
    </div>
  );
}
