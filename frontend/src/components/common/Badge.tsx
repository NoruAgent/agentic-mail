import type { ReactNode } from 'react';

type BadgeVariant =
  | 'default'
  | 'primary'
  | 'success'
  | 'warning'
  | 'danger'
  | 'info'
  | 'purple';

interface BadgeProps {
  children: ReactNode;
  variant?: BadgeVariant;
  className?: string;
  dot?: boolean;
}

const variantStyles: Record<BadgeVariant, string> = {
  default: 'bg-surface-200 text-zinc-300 border-surface-300',
  primary: 'bg-brand-600/15 text-brand-400 border-brand-600/20',
  success: 'bg-emerald-600/15 text-emerald-400 border-emerald-600/20',
  warning: 'bg-amber-600/15 text-amber-400 border-amber-600/20',
  danger: 'bg-red-600/15 text-red-400 border-red-600/20',
  info: 'bg-sky-600/15 text-sky-400 border-sky-600/20',
  purple: 'bg-purple-600/15 text-purple-400 border-purple-600/20',
};

export function getPriorityVariant(priority: string): BadgeVariant {
  switch (priority) {
    case 'critical': return 'danger';
    case 'high': return 'warning';
    case 'normal': return 'default';
    case 'low': return 'info';
    default: return 'default';
  }
}

export function getCategoryVariant(category: string): BadgeVariant {
  switch (category) {
    case 'work': return 'primary';
    case 'personal': return 'purple';
    case 'finance': return 'success';
    case 'travel': return 'info';
    case 'social': return 'warning';
    case 'spam': return 'danger';
    default: return 'default';
  }
}

export function getStatusVariant(status: string): BadgeVariant {
  switch (status) {
    case 'unread': return 'primary';
    case 'read': return 'default';
    case 'archived': return 'default';
    case 'deleted': return 'danger';
    case 'spam': return 'danger';
    case 'active': return 'success';
    case 'resolved': return 'default';
    case 'waiting': return 'warning';
    default: return 'default';
  }
}

export default function Badge({
  children,
  variant = 'default',
  className = '',
  dot = false,
}: BadgeProps) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 px-2 py-0.5 text-xs font-medium rounded-md border
        ${variantStyles[variant]} ${className}`}
    >
      {dot && (
        <span
          className={`w-1.5 h-1.5 rounded-full ${
            variant === 'success'
              ? 'bg-emerald-400'
              : variant === 'danger'
              ? 'bg-red-400'
              : variant === 'warning'
              ? 'bg-amber-400'
              : variant === 'primary'
              ? 'bg-brand-400'
              : 'bg-zinc-400'
          }`}
        />
      )}
      {children}
    </span>
  );
}
