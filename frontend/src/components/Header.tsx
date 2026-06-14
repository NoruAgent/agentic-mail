import { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Search,
  Bell,
  PenSquare,
  Wifi,
  WifiOff,
  Menu,
} from 'lucide-react';
import Button from './common/Button';

interface HeaderProps {
  connected: boolean;
  onToggleSidebar: () => void;
  sidebarCollapsed: boolean;
}

export default function Header({
  connected,
  onToggleSidebar,
  sidebarCollapsed,
}: HeaderProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      if (searchQuery.trim()) {
        navigate(`/inbox?search=${encodeURIComponent(searchQuery.trim())}`);
      }
    },
    [searchQuery, navigate]
  );

  return (
    <header
      className={`fixed top-0 right-0 z-30 h-16 bg-surface-50/80 backdrop-blur-xl border-b border-surface-200
        flex items-center gap-4 px-6
        ${sidebarCollapsed ? 'left-16' : 'left-60'}`}
      style={{ transition: 'left 0.2s ease' }}
    >
      {/* Mobile menu button */}
      <button
        onClick={onToggleSidebar}
        className="lg:hidden p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-surface-200
          transition-colors cursor-pointer"
        aria-label="Toggle sidebar"
      >
        <Menu size={20} />
      </button>

      {/* Search */}
      <form onSubmit={handleSearch} className="flex-1 max-w-md">
        <div className="relative">
          <Search
            size={16}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-zinc-500"
          />
          <input
            type="text"
            placeholder="Search emails..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full h-9 pl-9 pr-4 rounded-lg bg-surface-100 border border-surface-300
              text-sm text-zinc-100 placeholder-zinc-500
              focus:outline-none focus:ring-2 focus:ring-brand-500 focus:border-transparent
              transition-colors"
          />
        </div>
      </form>

      <div className="flex items-center gap-2">
        {/* Connection status */}
        <div
          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-medium
            ${connected ? 'text-emerald-400 bg-emerald-600/10' : 'text-red-400 bg-red-600/10'}`}
          title={connected ? 'Connected' : 'Disconnected'}
        >
          {connected ? <Wifi size={14} /> : <WifiOff size={14} />}
          <span className="hidden sm:inline">
            {connected ? 'Live' : 'Offline'}
          </span>
        </div>

        {/* Notifications */}
        <button
          className="relative p-2 rounded-lg text-zinc-400 hover:text-zinc-200 hover:bg-surface-200
            transition-colors cursor-pointer"
          aria-label="Notifications"
        >
          <Bell size={18} />
        </button>

        {/* Compose */}
        <Button
          variant="primary"
          size="sm"
          icon={<PenSquare size={14} />}
          onClick={() => navigate('/compose')}
        >
          <span className="hidden sm:inline">Compose</span>
        </Button>
      </div>
    </header>
  );
}
