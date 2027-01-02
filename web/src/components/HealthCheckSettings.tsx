'use client';

import { useCallback, useEffect, useState } from 'react';
import { POLLING_INTERVAL_HEALTH_STATE } from '@/lib/constants';
import type { ApiResponse, HealthCheckConfig, HealthState } from '@/types';
import { DEFAULT_HEALTH_STATE } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { Input } from './Input';
import { Toggle } from './Toggle';

interface HealthCheckSettingsProps {
  serverId: string;
  config: HealthCheckConfig;
  onSave: (config: HealthCheckConfig) => Promise<boolean>;
}

const STATUS_LABELS = {
  healthy: { text: '正常', className: 'text-accent' },
  warning: { text: '警告', className: 'text-warning' },
  critical: { text: '危険', className: 'text-danger' },
  unknown: { text: '不明', className: 'text-fg-soft' },
};

export function HealthCheckSettings({ serverId, config, onSave }: HealthCheckSettingsProps) {
  const [localConfig, setLocalConfig] = useState(config);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);
  const [healthState, setHealthState] = useState<HealthState>(DEFAULT_HEALTH_STATE);

  // propsの変更を監視してローカル状態を同期
  useEffect(() => {
    setLocalConfig(config);
    setHasChanges(false);
  }, [config]);

  const fetchHealthState = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/automation/health`);
      const data: ApiResponse<{ state: HealthState }> = await res.json();

      if (data.success && data.data) {
        setHealthState(data.data.state);
      }
    } catch {
      // 無視
    }
  }, [serverId]);

  useEffect(() => {
    fetchHealthState();
    const interval = setInterval(fetchHealthState, POLLING_INTERVAL_HEALTH_STATE);
    return () => clearInterval(interval);
  }, [fetchHealthState]);

  const handleChange = (updates: Partial<HealthCheckConfig>) => {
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

  const statusInfo = STATUS_LABELS[healthState.currentStatus];

  return (
    <Card>
      <CardHeader
        title="ヘルスチェック＆自動再起動"
        description="サーバーの健全性を監視し、問題時に自動対応"
        actions={
          <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
            保存
          </Button>
        }
      />
      <CardContent>
        <div className="space-y-6">
          {/* 現在のステータス */}
          {localConfig.enabled && (
            <div className="rounded-md border border-line bg-raised p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-fg-muted">現在のステータス</p>
                  <p className={`text-lg font-medium ${statusInfo.className}`}>{statusInfo.text}</p>
                </div>
                {healthState.lastCheckTime && (
                  <div className="text-right">
                    <p className="text-sm text-fg-muted">最終チェック</p>
                    <p className="text-sm">
                      {new Date(healthState.lastCheckTime).toLocaleString('ja-JP')}
                    </p>
                  </div>
                )}
              </div>
              {healthState.lastTps !== null && (
                <div className="mt-3 grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-fg-muted">TPS: </span>
                    <span className="font-mono">{healthState.lastTps.toFixed(1)}</span>
                  </div>
                  {healthState.lastMemoryPercent !== null && (
                    <div>
                      <span className="text-fg-muted">メモリ: </span>
                      <span className="font-mono">{healthState.lastMemoryPercent.toFixed(1)}%</span>
                    </div>
                  )}
                </div>
              )}
              {healthState.consecutiveFailures > 0 && (
                <p className="mt-2 text-sm text-warning">
                  連続失敗: {healthState.consecutiveFailures}回
                </p>
              )}
            </div>
          )}

          {/* 有効/無効トグル */}
          <Toggle
            label="ヘルスチェックを有効化"
            checked={localConfig.enabled}
            onChange={(checked) => handleChange({ enabled: checked })}
          />

          {localConfig.enabled && (
            <>
              {/* チェック間隔 */}
              <div className="max-w-xs">
                <Input
                  label="チェック間隔（秒）"
                  type="number"
                  value={localConfig.checkIntervalSeconds}
                  onChange={(e) => handleChange({ checkIntervalSeconds: Number(e.target.value) })}
                  min={30}
                  max={600}
                  helperText="30秒以上を推奨"
                />
              </div>

              {/* 閾値設定 */}
              <div className="grid grid-cols-2 gap-4 max-w-md">
                <Input
                  label="TPS閾値"
                  type="number"
                  value={localConfig.tpsThreshold}
                  onChange={(e) => handleChange({ tpsThreshold: Number(e.target.value) })}
                  min={1}
                  max={20}
                  helperText="この値を下回ると警告"
                />
                <Input
                  label="メモリ使用率閾値 (%)"
                  type="number"
                  value={localConfig.memoryThresholdPercent}
                  onChange={(e) => handleChange({ memoryThresholdPercent: Number(e.target.value) })}
                  min={50}
                  max={100}
                  helperText="この値を超えると警告"
                />
              </div>

              {/* 自動再起動設定 */}
              <div className="space-y-4 border-t border-line pt-4">
                <Toggle
                  label="自動再起動を有効化"
                  checked={localConfig.autoRestart}
                  onChange={(checked) => handleChange({ autoRestart: checked })}
                />

                {localConfig.autoRestart && (
                  <div className="grid grid-cols-2 gap-4 max-w-md">
                    <Input
                      label="連続失敗回数"
                      type="number"
                      value={localConfig.consecutiveFailures}
                      onChange={(e) =>
                        handleChange({ consecutiveFailures: Number(e.target.value) })
                      }
                      min={1}
                      max={10}
                      helperText="この回数連続で失敗すると再起動"
                    />
                    <Input
                      label="クールダウン（分）"
                      type="number"
                      value={localConfig.restartCooldownMinutes}
                      onChange={(e) =>
                        handleChange({ restartCooldownMinutes: Number(e.target.value) })
                      }
                      min={1}
                      max={60}
                      helperText="再起動後の待機時間"
                    />
                  </div>
                )}
              </div>

              {/* クラッシュ検出 */}
              <label className="flex items-center gap-3 cursor-pointer">
                <input
                  type="checkbox"
                  checked={localConfig.crashDetection}
                  onChange={(e) => handleChange({ crashDetection: e.target.checked })}
                />
                <div>
                  <span className="text-sm font-medium">クラッシュ検出</span>
                  <p className="text-xs text-fg-muted">予期しないサーバー停止を検出して通知</p>
                </div>
              </label>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
