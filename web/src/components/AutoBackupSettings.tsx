'use client';

import { useEffect, useState } from 'react';
import type { AutoBackupConfig } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { Input } from './Input';
import { Select } from './Select';
import { Toggle } from './Toggle';

interface AutoBackupSettingsProps {
  config: AutoBackupConfig;
  onSave: (config: AutoBackupConfig) => Promise<boolean>;
}

const DAY_OPTIONS = [
  { value: '0', label: '日曜日' },
  { value: '1', label: '月曜日' },
  { value: '2', label: '火曜日' },
  { value: '3', label: '水曜日' },
  { value: '4', label: '木曜日' },
  { value: '5', label: '金曜日' },
  { value: '6', label: '土曜日' },
];

const TIME_OPTIONS = Array.from({ length: 24 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return { value: `${hour}:00`, label: `${hour}:00` };
});

export function AutoBackupSettings({ config, onSave }: AutoBackupSettingsProps) {
  const [localConfig, setLocalConfig] = useState(config);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // propsの変更を監視してローカル状態を同期
  useEffect(() => {
    setLocalConfig(config);
    setHasChanges(false);
  }, [config]);

  const handleChange = (updates: Partial<AutoBackupConfig>) => {
    setLocalConfig((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const handleRetentionChange = (key: keyof AutoBackupConfig['retention'], value: number) => {
    setLocalConfig((prev) => ({
      ...prev,
      retention: { ...prev.retention, [key]: value },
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

  return (
    <Card>
      <CardHeader
        title="自動バックアップ"
        description="定期的なバックアップと保持ポリシー"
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
            label="自動バックアップを有効化"
            checked={localConfig.enabled}
            onChange={(checked) => handleChange({ enabled: checked })}
          />

          {localConfig.enabled && (
            <>
              {/* スケジュールタイプ */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">バックアップスケジュール</p>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={localConfig.scheduleType === 'daily'}
                      onChange={() => handleChange({ scheduleType: 'daily' })}
                    />
                    <span className="text-sm">毎日</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={localConfig.scheduleType === 'weekly'}
                      onChange={() => handleChange({ scheduleType: 'weekly' })}
                    />
                    <span className="text-sm">毎週</span>
                  </label>
                </div>
              </div>

              {/* 時刻設定 */}
              <div className="grid grid-cols-2 gap-4 max-w-md">
                {localConfig.scheduleType === 'daily' ? (
                  <Select
                    label="バックアップ時刻"
                    value={localConfig.dailyTime}
                    onChange={(e) => handleChange({ dailyTime: e.target.value })}
                    options={TIME_OPTIONS}
                  />
                ) : (
                  <>
                    <Select
                      label="曜日"
                      value={String(localConfig.weeklyDay)}
                      onChange={(e) => handleChange({ weeklyDay: Number(e.target.value) })}
                      options={DAY_OPTIONS}
                    />
                    <Select
                      label="時刻"
                      value={localConfig.weeklyTime}
                      onChange={(e) => handleChange({ weeklyTime: e.target.value })}
                      options={TIME_OPTIONS}
                    />
                  </>
                )}
              </div>

              {/* イベントトリガー */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">イベント時バックアップ</p>
                <div className="flex gap-6">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.backupOnStart}
                      onChange={(e) => handleChange({ backupOnStart: e.target.checked })}
                    />
                    <span className="text-sm">サーバー起動時</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={localConfig.backupOnStop}
                      onChange={(e) => handleChange({ backupOnStop: e.target.checked })}
                    />
                    <span className="text-sm">サーバー停止時</span>
                  </label>
                </div>
              </div>

              {/* バックアップタイプ */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">バックアップ種類</p>
                <div className="flex gap-4">
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={localConfig.backupType === 'world'}
                      onChange={() => handleChange({ backupType: 'world' })}
                    />
                    <span className="text-sm">ワールドのみ</span>
                  </label>
                  <label className="flex items-center gap-2 cursor-pointer">
                    <input
                      type="radio"
                      checked={localConfig.backupType === 'full'}
                      onChange={() => handleChange({ backupType: 'full' })}
                    />
                    <span className="text-sm">フルバックアップ</span>
                  </label>
                </div>
                <p className="text-xs text-fg-muted mt-1">
                  フルバックアップはワールド、プラグイン/Mod、設定ファイルを含みます
                </p>
              </div>

              {/* 保持ポリシー */}
              <div>
                <p className="text-sm font-medium text-fg-soft mb-3">保持ポリシー</p>
                <div className="grid grid-cols-2 gap-4 max-w-md">
                  <Input
                    label="最大保持数"
                    type="number"
                    value={localConfig.retention.maxCount}
                    onChange={(e) => handleRetentionChange('maxCount', Number(e.target.value))}
                    min={1}
                    max={100}
                    helperText="この数を超えると古いものから削除"
                  />
                  <Input
                    label="最大保持日数"
                    type="number"
                    value={localConfig.retention.maxAgeDays}
                    onChange={(e) => handleRetentionChange('maxAgeDays', Number(e.target.value))}
                    min={1}
                    max={365}
                    helperText="この日数を超えると削除"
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
