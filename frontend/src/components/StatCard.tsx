import type { ReactNode } from 'react';

interface StatCardProps {
  label: string;
  value: string | number;
  icon: ReactNode;
  trend?: {
    value: number;
    direction: 'up' | 'down';
  };
  variant?: 'default' | 'primary' | 'success' | 'warning' | 'danger';
}

const variantStyles = {
  default: 'bg-surface-50 border-surface-200',
  primary: 'bg-brand-600/5 border-brand-600/20',
  success: 'bg-emerald-600/5 border-emerald-600/20',
  warning: 'bg-amber-600/5 border-amber-600/20',
  danger: 'bg-red-600/5 border-red-600/20',
};

const iconVariantStyles = {
  default: 'bg-surface-200 text-zinc-400',
  primary: 'bg-brand-600/15 text-brand-400',
  success: 'bg-emerald-600/15 text-emerald-400',
  warning: 'bg-amber-600/15 text-amber-400',
  danger: 'bg-red-600/15 text-red-400',
};

export default function StatCard({
  label,
  value,
  icon,
  trend,
  variant = 'default',
}: StatCardProps) {
  return (
    <div
      className={`rounded-xl border p-5 ${variantStyles[variant]}
        hover:border-surface-300 transition-colors`}
    >
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-zinc-400 font-medium">{label}</span>
        <div
          className={`w-9 h-9 rounded-lg flex items-center justify-center
            ${iconVariantStyles[variant]}`}
        >
          {icon}
        </div>
      </div>
      <div className="flex items-end gap-2">
        <span className="text-2xl font-bold text-zinc-100 tabular-nums">
          {typeof value === 'number' ? value.toLocaleString() : value}
        </span>
        {trend && (
          <span
            className={`text-xs font-medium mb-0.5 ${
              trend.direction === 'up' ? 'text-emerald-400' : 'text-red-400'
            }`}
          >
            {trend.direction === 'up' ? '↑' : '↓'} {Math.abs(trend.value)}%
          </span>
        )}
      </div>
    </div>
  );
}
