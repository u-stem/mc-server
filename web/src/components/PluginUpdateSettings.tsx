'use client';

import { useCallback, useEffect, useState } from 'react';
import type {
  ApiResponse,
  PluginAutoUpdateConfig,
  PluginUpdateInfo,
  PluginUpdateState,
} from '@/types';
import { DEFAULT_PLUGIN_UPDATE_STATE } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { Input } from './Input';
import { Tag } from './Tag';
import { useToast } from './Toast';
import { Toggle } from './Toggle';

interface PluginUpdateSettingsProps {
  serverId: string;
  config: PluginAutoUpdateConfig;
  onSave: (config: PluginAutoUpdateConfig) => Promise<boolean>;
}

export function PluginUpdateSettings({ serverId, config, onSave }: PluginUpdateSettingsProps) {
  const { addToast } = useToast();
  const [localConfig, setLocalConfig] = useState(config);
  const [saving, setSaving] = useState(false);
  const [checking, setChecking] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [updateState, setUpdateState] = useState<PluginUpdateState>(DEFAULT_PLUGIN_UPDATE_STATE);

  // propsの変更を監視してローカル状態を同期
  useEffect(() => {
    setLocalConfig(config);
    setHasChanges(false);
  }, [config]);

  const fetchUpdateState = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/automation/plugins/check`);
      const data: ApiResponse<{ state: PluginUpdateState }> = await res.json();

      if (data.success && data.data) {
        setUpdateState(data.data.state);
      }
    } catch {
      // 無視
    }
  }, [serverId]);

  useEffect(() => {
    fetchUpdateState();
  }, [fetchUpdateState]);

  const handleChange = (updates: Partial<PluginAutoUpdateConfig>) => {
    setLocalConfig((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const handleSave = async () => {
    setSaving(true);
    const success = await onSave(localConfig);
    if (success) {
      setHasChanges(false);
    }
    setSaving(false);
  };

  const handleCheckNow = async () => {
    setChecking(true);
    try {
      const res = await fetch(`/api/servers/${serverId}/automation/plugins/check`, {
        method: 'POST',
      });

      const data: ApiResponse<{ updates: PluginUpdateInfo[] }> = await res.json();

      if (data.success && data.data) {
        const availableUpdates = data.data.updates.filter((u) => u.updateAvailable);
        if (availableUpdates.length > 0) {
          addToast('info', `${availableUpdates.length}件のプラグイン更新があります`);
        } else {
          addToast('success', 'すべてのプラグインは最新です');
        }
        await fetchUpdateState();
      } else {
        addToast('error', data.error || 'チェックに失敗しました');
      }
    } catch {
      addToast('error', 'チェックに失敗しました');
    } finally {
      setChecking(false);
    }
  };

  const availableUpdates = updateState.updates.filter((u) => u.updateAvailable);

  return (
    <Card>
      <CardHeader
        title="プラグイン更新チェック"
        description="Modrinthから最新バージョンをチェック"
        actions={
          <div className="flex gap-2">
            <Button variant="secondary" onClick={handleCheckNow} loading={checking}>
              今すぐチェック
            </Button>
            <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
              保存
            </Button>
          </div>
        }
      />
      <CardContent>
        <div className="space-y-6">
          {/* 更新状態表示 */}
          {updateState.lastCheckTime && (
            <div className="rounded-md border border-line bg-raised p-4">
              <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
                <p className="text-sm text-fg-muted">
                  最終チェック: {new Date(updateState.lastCheckTime).toLocaleString('ja-JP')}
                </p>
                {availableUpdates.length > 0 && (
                  <Tag tone="warning">{availableUpdates.length}件の更新あり</Tag>
                )}
              </div>

              {availableUpdates.length > 0 ? (
                <div className="space-y-2">
                  {availableUpdates.map((update) => (
                    <div
                      key={update.pluginName}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-sm bg-inset p-2.5 text-sm"
                    >
                      <span className="min-w-0 font-medium wrap-anywhere">{update.pluginName}</span>
                      <span>
                        <span className="text-fg-muted">{update.currentVersion}</span>
                        <span className="mx-2">→</span>
                        <span className="text-accent">{update.latestVersion}</span>
                      </span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-sm text-fg-muted">すべてのプラグインは最新です</p>
              )}
            </div>
          )}

          {/* 有効/無効トグル */}
          <Toggle
            label="自動チェックを有効化"
            checked={localConfig.enabled}
            onChange={(checked) => handleChange({ enabled: checked })}
          />

          {localConfig.enabled && (
            <>
              {/* チェック間隔 */}
              <div className="max-w-xs">
                <Input
                  label="チェック間隔（時間）"
                  type="number"
                  value={localConfig.checkIntervalHours}
                  onChange={(e) => handleChange({ checkIntervalHours: Number(e.target.value) })}
                  min={1}
                  max={168}
                  helperText="1〜168時間（1週間）"
                />
              </div>

              {/* 通知設定 */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.notifyOnUpdate}
                  onChange={(e) => handleChange({ notifyOnUpdate: e.target.checked })}
                />
                <div>
                  <span className="text-sm font-medium">更新検出時に通知</span>
                  <p className="text-xs text-fg-muted">Discord通知が有効な場合に送信</p>
                </div>
              </label>

              {/* 除外プラグイン */}
              <div>
                <Input
                  label="除外するプラグイン"
                  value={localConfig.excludePlugins.join(', ')}
                  onChange={(e) =>
                    handleChange({
                      excludePlugins: e.target.value
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                  placeholder="plugin1, plugin2"
                  helperText="カンマ区切りでプラグイン名を入力"
                />
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
