import { getDb } from '../connection.js';
import { getRecentLogs } from './logs.js';
import type { DashboardStats, AgentLog } from '../../types/index.js';

export function getOverview(): DashboardStats {
  const db = getDb();

  const totalRow = db.prepare('SELECT COUNT(*) as count FROM emails').get() as { count: number };
  const unreadRow = db.prepare("SELECT COUNT(*) as count FROM emails WHERE status = 'unread'").get() as {
    count: number;
  };

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const todayISO = today.toISOString();
  const todayRow = db.prepare('SELECT COUNT(*) as count FROM emails WHERE received_at >= ?').get(todayISO) as {
    count: number;
  };

  const weekAgo = new Date(today);
  weekAgo.setDate(weekAgo.getDate() - 7);
  const weekISO = weekAgo.toISOString();
  const weekRow = db.prepare('SELECT COUNT(*) as count FROM emails WHERE received_at >= ?').get(weekISO) as {
    count: number;
  };

  // Category breakdown
  const catRows = db
    .prepare('SELECT category, COUNT(*) as count FROM emails GROUP BY category')
    .all() as Array<{ category: string; count: number }>;
  const categoryBreakdown: Record<string, number> = {};
  for (const r of catRows) categoryBreakdown[r.category] = r.count;

  // Priority breakdown
  const priRows = db
    .prepare('SELECT priority, COUNT(*) as count FROM emails GROUP BY priority')
    .all() as Array<{ priority: string; count: number }>;
  const priorityBreakdown: Record<string, number> = {};
  for (const r of priRows) priorityBreakdown[r.priority] = r.count;

  // Volume by day (last 14 days)
  const volumeRows = db
    .prepare(
      `SELECT DATE(received_at) as date, COUNT(*) as count
       FROM emails
       WHERE received_at >= datetime('now', '-14 days')
       GROUP BY DATE(received_at)
       ORDER BY date ASC`,
    )
    .all() as Array<{ date: string; count: number }>;

  // Recent activity
  const recentActivity: AgentLog[] = getRecentLogs(20);

  return {
    totalEmails: totalRow.count,
    unreadCount: unreadRow.count,
    todayCount: todayRow.count,
    weekCount: weekRow.count,
    categoryBreakdown,
    priorityBreakdown,
    volumeByDay: volumeRows,
    recentActivity,
  };
}
