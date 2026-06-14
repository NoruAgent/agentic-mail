import { useState } from 'react';
import { useConfig, useUpdateConfig } from '@/hooks/useConfig';
import type { ConfigItem } from '@/types';
import Input from '@/components/common/Input';
import Button from '@/components/common/Button';
import { Save, Loader2, Settings as SettingsIcon, RefreshCw } from 'lucide-react';

export default function Settings() {
  const { data: configItems, isLoading, error, refetch } = useConfig();
  const updateConfig = useUpdateConfig();
  const [editingValues, setEditingValues] = useState<Record<string, string>>({});

  const items: ConfigItem[] = Array.isArray(configItems) ? configItems : [];

  const getValue = (item: ConfigItem) =>
    editingValues[item.key] ?? item.value;

  const handleChange = (key: string, value: string) => {
    setEditingValues((prev) => ({ ...prev, [key]: value }));
  };

  const handleSave = async (item: ConfigItem) => {
    const value = getValue(item);
    if (value === item.value) return;
    try {
      await updateConfig.mutateAsync({ key: item.key, value });
      setEditingValues((prev) => {
        const next = { ...prev };
        delete next[item.key];
        return next;
      });
    } catch {
      // Error handled
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-zinc-100">Settings</h1>
          <p className="text-sm text-zinc-500 mt-1">
            System configuration and preferences
          </p>
        </div>
        <Button
          variant="secondary"
          size="sm"
          onClick={() => refetch()}
          icon={<RefreshCw size={14} />}
        >
          Refresh
        </Button>
      </div>

      {isLoading && (
        <div className="flex items-center justify-center py-20">
          <Loader2 size={24} className="animate-spin text-zinc-500" />
        </div>
      )}

      {error && (
        <div className="text-center py-20 text-zinc-500">
          <p className="text-sm">Failed to load configuration</p>
        </div>
      )}

      {!isLoading && !error && items.length === 0 && (
        <div className="flex flex-col items-center justify-center py-20 text-zinc-500 bg-surface-50 rounded-xl border border-surface-200">
          <SettingsIcon size={40} className="mb-3 opacity-50" />
          <p className="text-sm">No configuration items</p>
          <p className="text-xs text-zinc-600 mt-1">
            Configuration will appear here once available
          </p>
        </div>
      )}

      {!isLoading && !error && items.length > 0 && (
        <div className="bg-surface-50 rounded-xl border border-surface-200 divide-y divide-surface-200">
          {items.map((item) => {
            const currentValue = getValue(item);
            const hasChanges = currentValue !== item.value;

            return (
              <div key={item.key} className="p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div>
                    <span className="text-sm font-medium text-zinc-200 font-mono">
                      {item.key}
                    </span>
                    {item.description && (
                      <p className="text-xs text-zinc-500 mt-0.5">
                        {item.description}
                      </p>
                    )}
                  </div>
                  {hasChanges && (
                    <Button
                      size="sm"
                      variant="primary"
                      onClick={() => handleSave(item)}
                      loading={updateConfig.isPending}
                      icon={<Save size={12} />}
                    >
                      Save
                    </Button>
                  )}
                </div>
                <Input
                  value={currentValue}
                  onChange={(e) => handleChange(item.key, e.target.value)}
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
