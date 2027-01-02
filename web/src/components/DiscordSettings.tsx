'use client';

import { useEffect, useState } from 'react';
import type { ApiResponse, DiscordWebhookConfig } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { Input } from './Input';
import { useToast } from './Toast';
import { Toggle } from './Toggle';

interface DiscordSettingsProps {
  serverId: string;
  config: DiscordWebhookConfig;
  onSave: (config: DiscordWebhookConfig) => Promise<boolean>;
}

export function DiscordSettings({ serverId, config, onSave }: DiscordSettingsProps) {
  const { addToast } = useToast();
  const [localConfig, setLocalConfig] = useState(config);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // propsの変更を監視してローカル状態を同期
  useEffect(() => {
    setLocalConfig(config);
    setHasChanges(false);
  }, [config]);

  const handleChange = (updates: Partial<DiscordWebhookConfig>) => {
    setLocalConfig((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const handleThresholdChange = (
    key: keyof DiscordWebhookConfig['alertThresholds'],
    value: number
  ) => {
    setLocalConfig((prev) => ({
      ...prev,
      alertThresholds: { ...prev.alertThresholds, [key]: value },
    }));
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

  const handleTest = async () => {
    if (!localConfig.webhookUrl) {
      addToast('error', 'Webhook URLを入力してください');
      return;
    }

    setTesting(true);
    try {
      const res = await fetch(`/api/servers/${serverId}/automation/discord/test`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ webhookUrl: localConfig.webhookUrl }),
      });

      const data: ApiResponse<void> = await res.json();

      if (data.success) {
        addToast('success', 'テスト通知を送信しました');
      } else {
        addToast('error', data.error || 'テスト送信に失敗しました');
      }
    } catch {
      addToast('error', 'テスト送信に失敗しました');
    } finally {
      setTesting(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="Discord通知"
        description="サーバーイベントをDiscordに通知（プレイヤー参加/退出はDiscordプラグインを使用）"
        actions={
          <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
            保存
          </Button>
        }
      />
      <CardContent>
        <div className="space-y-6">
          {/* 有効/無効トグル */}
          <Toggle
            label="Discord通知を有効化"
            checked={localConfig.enabled}
            onChange={(checked) => handleChange({ enabled: checked })}
          />

          {localConfig.enabled && (
            <>
              {/* Webhook URL */}
              <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
                <Input
                  id="webhook-url"
                  label="Webhook URL"
                  type="url"
                  value={localConfig.webhookUrl}
                  onChange={(e) => handleChange({ webhookUrl: e.target.value })}
                  placeholder="https://discord.com/api/webhooks/..."
                  helperText="サーバー設定 → 連携サービス → Webhookから取得"
                />
                <div className="sm:pt-[1.625rem]">
                  <Button
                    variant="secondary"
                    onClick={handleTest}
                    loading={testing}
                    disabled={!localConfig.webhookUrl}
                  >
                    テスト
                  </Button>
                </div>
              </div>

              {/* 通知設定 */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">通知するイベント</p>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnStart}
                      onChange={(e) => handleChange({ notifyOnStart: e.target.checked })}
                    />
                    <span className="text-sm">サーバー起動</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnStop}
                      onChange={(e) => handleChange({ notifyOnStop: e.target.checked })}
                    />
                    <span className="text-sm">サーバー停止</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnCrash}
                      onChange={(e) => handleChange({ notifyOnCrash: e.target.checked })}
                    />
                    <span className="text-sm">クラッシュ検出</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnAlert}
                      onChange={(e) => handleChange({ notifyOnAlert: e.target.checked })}
                    />
                    <span className="text-sm">ヘルスアラート</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnBackup}
                      onChange={(e) => handleChange({ notifyOnBackup: e.target.checked })}
                    />
                    <span className="text-sm">バックアップ完了</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.notifyOnPluginUpdate}
                      onChange={(e) => handleChange({ notifyOnPluginUpdate: e.target.checked })}
                    />
                    <span className="text-sm">プラグイン更新</span>
                  </label>
                </div>
              </div>

              {/* アラート閾値 */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">アラート閾値</p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <Input
                    label="TPS警告"
                    type="number"
                    value={localConfig.alertThresholds.tpsWarning}
                    onChange={(e) => handleThresholdChange('tpsWarning', Number(e.target.value))}
                    min={1}
                    max={20}
                    helperText="この値を下回ると警告"
                  />
                  <Input
                    label="TPS危険"
                    type="number"
                    value={localConfig.alertThresholds.tpsCritical}
                    onChange={(e) => handleThresholdChange('tpsCritical', Number(e.target.value))}
                    min={1}
                    max={20}
                    helperText="この値を下回ると危険"
                  />
                  <Input
                    label="メモリ警告 (%)"
                    type="number"
                    value={localConfig.alertThresholds.memoryWarning}
                    onChange={(e) => handleThresholdChange('memoryWarning', Number(e.target.value))}
                    min={50}
                    max={100}
                    helperText="この値を超えると警告"
                  />
                  <Input
                    label="メモリ危険 (%)"
                    type="number"
                    value={localConfig.alertThresholds.memoryCritical}
                    onChange={(e) =>
                      handleThresholdChange('memoryCritical', Number(e.target.value))
                    }
                    min={50}
                    max={100}
                    helperText="この値を超えると危険"
                  />
                </div>
              </div>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
