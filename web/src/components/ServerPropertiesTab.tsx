'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse, PropertyCategory } from '@/types';
import { PROPERTY_CATEGORIES } from '@/types';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { EmptyState } from './EmptyState';
import { Input } from './Input';
import { LoadingState } from './LoadingState';
import { Select } from './Select';
import { useToast } from './Toast';

interface ServerPropertiesTabProps {
  serverId: string;
  serverRunning?: boolean;
  /** 'card' = Card wrapper付き (default), 'plain' = wrapper無し */
  variant?: 'card' | 'plain';
}

interface ServerProperties {
  [key: string]: string | number | boolean;
}

export function ServerPropertiesTab({
  serverId,
  serverRunning,
  variant = 'card',
}: ServerPropertiesTabProps) {
  const { addToast } = useToast();
  const [properties, setProperties] = useState<ServerProperties | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [activeCategory, setActiveCategory] = useState<PropertyCategory>('gameplay');

  const fetchProperties = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/properties`);
      const data: ApiResponse<ServerProperties> = await res.json();
      if (data.success && data.data) {
        setProperties(data.data);
      }
    } catch {
      addToast('error', 'サーバー設定の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [serverId, addToast]);

  useEffect(() => {
    fetchProperties();
  }, [fetchProperties]);

  const handlePropertyChange = (key: string, value: string | number | boolean) => {
    if (!properties) return;
    setProperties({ ...properties, [key]: value });
    setHasChanges(true);
  };

  const handleSave = async () => {
    if (!properties || !hasChanges) return;

    setSaving(true);
    try {
      const res = await fetch(`/api/servers/${serverId}/properties`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(properties),
      });

      const data: ApiResponse<ServerProperties> = await res.json();

      if (data.success) {
        setProperties(data.data || properties);
        setHasChanges(false);
        addToast('success', '設定を保存しました。変更を反映するにはサーバーを再起動してください。');
      } else {
        addToast('error', data.error || '設定の保存に失敗しました');
      }
    } catch {
      addToast('error', '設定の保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    fetchProperties();
    setHasChanges(false);
  };

  const renderProperty = (
    prop: (typeof PROPERTY_CATEGORIES)[PropertyCategory]['properties'][number]
  ) => {
    if (!properties) return null;
    const value = properties[prop.key as keyof ServerProperties];

    switch (prop.type) {
      case 'boolean':
        return (
          <label className="flex items-center gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={value as boolean}
              onChange={(e) => handlePropertyChange(prop.key, e.target.checked)}
            />
            <span className="text-sm">{prop.label}</span>
          </label>
        );
      case 'select':
        return (
          <Select
            label={prop.label}
            value={value as string}
            onChange={(e) => handlePropertyChange(prop.key, e.target.value)}
            options={(prop.options ?? []).map((opt) => ({ value: opt, label: opt }))}
          />
        );
      case 'number':
        return (
          <Input
            label={prop.label}
            type="number"
            value={value as number}
            onChange={(e) => handlePropertyChange(prop.key, parseInt(e.target.value, 10) || 0)}
            min={prop.min}
            max={prop.max}
          />
        );
      default:
        return (
          <Input
            label={prop.label}
            type="text"
            value={value as string}
            onChange={(e) => handlePropertyChange(prop.key, e.target.value)}
          />
        );
    }
  };

  const categories = Object.entries(PROPERTY_CATEGORIES) as [
    PropertyCategory,
    (typeof PROPERTY_CATEGORIES)[PropertyCategory],
  ][];

  const content = (
    <>
      {variant === 'plain' && (
        <div className="flex justify-end gap-2 mb-4">
          {hasChanges && (
            <Button variant="ghost" onClick={handleReset} disabled={saving}>
              リセット
            </Button>
          )}
          <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
            保存
          </Button>
        </div>
      )}
      {loading ? (
        <LoadingState compact />
      ) : !properties ? (
        <EmptyState message="設定を読み込めませんでした" />
      ) : (
        <>
          {serverRunning && hasChanges && (
            <Alert variant="warning">
              サーバーが起動中です。設定の変更を反映するには再起動が必要です。
            </Alert>
          )}

          <div className="mb-6 flex flex-wrap gap-2 border-b border-line pb-4">
            {categories.map(([key, category]) => (
              <button
                type="button"
                key={key}
                onClick={() => setActiveCategory(key)}
                className={`rounded-md border px-3 py-1.5 text-sm whitespace-nowrap transition-colors ${activeCategory === key ? 'border-accent bg-accent/15 font-semibold text-accent' : 'border-line-strong text-fg-soft hover:border-fg-muted hover:text-fg'}`}
              >
                {category.label}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            {PROPERTY_CATEGORIES[activeCategory].properties.map((prop) => (
              <div key={prop.key}>{renderProperty(prop)}</div>
            ))}
          </div>
        </>
      )}
    </>
  );

  if (variant === 'plain') {
    return content;
  }

  return (
    <Card>
      <CardHeader
        title="サーバー設定"
        description="server.properties の設定"
        actions={
          <div className="flex gap-2">
            {hasChanges && (
              <Button variant="ghost" onClick={handleReset} disabled={saving}>
                リセット
              </Button>
            )}
            <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
              保存
            </Button>
          </div>
        }
      />
      <CardContent>{content}</CardContent>
    </Card>
  );
}
