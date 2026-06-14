import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';
import type { CategoryStat } from '@/types';

interface CategoryChartProps {
  data: CategoryStat[];
}

const COLORS = [
  '#3b82f6',
  '#8b5cf6',
  '#10b981',
  '#f59e0b',
  '#ef4444',
  '#06b6d4',
  '#ec4899',
  '#f97316',
  '#6366f1',
  '#84cc16',
];

export default function CategoryChart({ data }: CategoryChartProps) {
  return (
    <div className="bg-surface-50 rounded-xl border border-surface-200 p-5">
      <h3 className="text-sm font-medium text-zinc-300 mb-4">
        Categories
      </h3>
      <div className="h-64">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={90}
              paddingAngle={3}
              dataKey="count"
              nameKey="category"
            >
              {data.map((_, index) => (
                <Cell
                  key={`cell-${index}`}
                  fill={COLORS[index % COLORS.length]}
                  stroke="transparent"
                />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                backgroundColor: '#18181b',
                border: '1px solid #3f3f46',
                borderRadius: '8px',
                color: '#e4e4e7',
                fontSize: '12px',
              }}
              formatter={(value: number, name: string) => [
                `${value} emails`,
                name,
              ]}
            />
            <Legend
              wrapperStyle={{ fontSize: '12px', color: '#a1a1aa' }}
              formatter={(value: string) => (
                <span style={{ color: '#a1a1aa' }}>{value}</span>
              )}
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
