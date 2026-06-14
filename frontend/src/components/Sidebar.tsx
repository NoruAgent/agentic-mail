import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Inbox,
  MessageSquare,
  Send,
  ScrollText,
  GitBranch,
  Settings,
  Mail,
} from 'lucide-react';

interface NavItem {
  to: string;
  icon: React.ReactNode;
  label: string;
  badge?: number;
}

interface SidebarProps {
  collapsed: boolean;
  onToggle: () => void;
  unreadCount?: number;
}

export default function Sidebar({ collapsed, unreadCount }: SidebarProps) {
  const navItems: NavItem[] = [
    { to: '/', icon: <LayoutDashboard size={20} />, label: 'Dashboard' },
    { to: '/inbox', icon: <Inbox size={20} />, label: 'Inbox', badge: unreadCount },
    { to: '/threads', icon: <MessageSquare size={20} />, label: 'Threads' },
    { to: '/sent', icon: <Send size={20} />, label: 'Sent' },
    { to: '/logs', icon: <ScrollText size={20} />, label: 'Agent Logs' },
    { to: '/rules', icon: <GitBranch size={20} />, label: 'Rules' },
    { to: '/settings', icon: <Settings size={20} />, label: 'Settings' },
  ];

  return (
    <aside
      className={`fixed top-0 left-0 z-40 h-screen bg-surface-50 border-r border-surface-200
        sidebar-transition flex flex-col
        ${collapsed ? 'w-16' : 'w-60'}`}
    >
      {/* Logo */}
      <div className="flex items-center gap-3 h-16 px-4 border-b border-surface-200 flex-shrink-0">
        <div className="w-8 h-8 rounded-lg bg-brand-600 flex items-center justify-center flex-shrink-0">
          <Mail size={18} className="text-white" />
        </div>
        {!collapsed && (
          <span className="text-base font-semibold text-zinc-100 truncate">
            Agentic Mail
          </span>
        )}
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-3 px-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.to === '/'}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition-colors
              ${
                isActive
                  ? 'bg-surface-200 text-zinc-100'
                  : 'text-zinc-400 hover:text-zinc-200 hover:bg-surface-100'
              }
              ${collapsed ? 'justify-center' : ''}`
            }
            title={collapsed ? item.label : undefined}
          >
            <span className="flex-shrink-0">{item.icon}</span>
            {!collapsed && (
              <>
                <span className="flex-1 truncate">{item.label}</span>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className="flex-shrink-0 min-w-[20px] h-5 px-1.5 rounded-full bg-brand-600 text-white text-xs font-semibold flex items-center justify-center">
                    {item.badge > 99 ? '99+' : item.badge}
                  </span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      {!collapsed && (
        <div className="p-4 border-t border-surface-200">
          <div className="flex items-center gap-2 text-xs text-zinc-500">
            <div className="w-2 h-2 rounded-full bg-emerald-500" />
            <span>Agent Active</span>
          </div>
        </div>
      )}
    </aside>
  );
}
