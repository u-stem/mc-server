'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse, DaySchedule, ServerSchedule } from '@/types';
import { DEFAULT_SERVER_SCHEDULE } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { LoadingState } from './LoadingState';
import { Select } from './Select';
import { useToast } from './Toast';
import { Toggle } from './Toggle';

interface ScheduleSettingsProps {
  serverId: string;
}

const DAY_NAMES = ['日曜', '月曜', '火曜', '水曜', '木曜', '金曜', '土曜'];

const TIMEZONE_OPTIONS = [
  { value: 'Asia/Tokyo', label: 'Asia/Tokyo (JST)' },
  { value: 'UTC', label: 'UTC' },
  { value: 'America/New_York', label: 'America/New_York (EST/EDT)' },
  { value: 'America/Los_Angeles', label: 'America/Los_Angeles (PST/PDT)' },
  { value: 'Europe/London', label: 'Europe/London (GMT/BST)' },
];

const TIME_OPTIONS = Array.from({ length: 25 }, (_, i) => {
  const hour = i.toString().padStart(2, '0');
  return { value: `${hour}:00`, label: `${hour}:00` };
});

export function ScheduleSettings({ serverId }: ScheduleSettingsProps) {
  const { addToast } = useToast();
  const [schedule, setSchedule] = useState<ServerSchedule>(DEFAULT_SERVER_SCHEDULE);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  const fetchSchedule = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/schedule`);
      const data: ApiResponse<ServerSchedule> = await res.json();

      if (data.success && data.data) {
        setSchedule(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch schedule:', error);
      addToast('error', 'スケジュールの取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [serverId, addToast]);

  useEffect(() => {
    fetchSchedule();
  }, [fetchSchedule]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const res = await fetch(`/api/servers/${serverId}/schedule`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(schedule),
      });

      const data: ApiResponse<ServerSchedule> = await res.json();

      if (data.success) {
        setHasChanges(false);
        addToast('success', 'スケジュールを保存しました');
      } else {
        addToast('error', data.error || '保存に失敗しました');
      }
    } catch {
      addToast('error', '保存に失敗しました');
    } finally {
      setSaving(false);
    }
  };

  const updateSchedule = (updates: Partial<ServerSchedule>) => {
    setSchedule((prev) => ({ ...prev, ...updates }));
    setHasChanges(true);
  };

  const updateDaySchedule = (day: number, updates: Partial<DaySchedule>) => {
    setSchedule((prev) => ({
      ...prev,
      weeklySchedule: {
        ...prev.weeklySchedule,
        [day]: { ...prev.weeklySchedule[day], ...updates },
      },
    }));
    setHasChanges(true);
  };

  if (loading) {
    return (
      <Card>
        <LoadingState compact />
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader
        title="スケジュール設定"
        description="サーバーの自動起動・停止を設定"
        actions={
          <Button onClick={handleSave} loading={saving} disabled={!hasChanges}>
            保存
          </Button>
        }
      />
      <CardContent>
        <div className="space-y-6">
          <Toggle
            label="スケジュールを有効化"
            checked={schedule.enabled}
            onChange={(checked) => updateSchedule({ enabled: checked })}
          />

          {schedule.enabled && (
            <>
              <div className="max-w-xs">
                <Select
                  label="タイムゾーン"
                  value={schedule.timezone}
                  onChange={(e) => updateSchedule({ timezone: e.target.value })}
                  options={TIMEZONE_OPTIONS}
                />
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-line">
                      <th className="px-2 py-2 text-left first:pl-0 font-medium text-fg-muted">
                        曜日
                      </th>
                      <th className="px-2 py-2 text-center font-medium text-fg-muted">有効</th>
                      <th className="px-2 py-2 text-left first:pl-0 font-medium text-fg-muted">
                        開始
                      </th>
                      <th className="px-2 py-2 text-left first:pl-0 font-medium text-fg-muted">
                        終了
                      </th>
                    </tr>
                  </thead>
                  <tbody>
                    {[0, 1, 2, 3, 4, 5, 6].map((day) => {
                      const daySchedule = schedule.weeklySchedule[day];
                      return (
                        <tr key={day} className="border-b border-line last:border-0">
                          <td
                            className={`py-2 pr-2 font-medium whitespace-nowrap ${daySchedule?.enabled ? '' : 'text-fg-muted'}`}
                          >
                            {DAY_NAMES[day]}
                          </td>
                          <td className="px-2 py-2 text-center">
                            <input
                              type="checkbox"
                              checked={daySchedule?.enabled || false}
                              onChange={(e) =>
                                updateDaySchedule(day, { enabled: e.target.checked })
                              }
                            />
                          </td>
                          <td className="px-2 py-2">
                            <Select
                              value={daySchedule?.startTime || '20:00'}
                              onChange={(e) =>
                                updateDaySchedule(day, { startTime: e.target.value })
                              }
                              disabled={!daySchedule?.enabled}
                              options={TIME_OPTIONS}
                              className="min-w-24"
                            />
                          </td>
                          <td className="px-2 py-2">
                            <Select
                              value={daySchedule?.endTime || '23:00'}
                              onChange={(e) => updateDaySchedule(day, { endTime: e.target.value })}
                              disabled={!daySchedule?.enabled}
                              options={TIME_OPTIONS}
                              className="min-w-24"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              <p className="text-sm text-fg-muted">
                スケジュールが有効な場合、設定した時間帯にサーバーが自動的に起動・停止します。
                手動での操作は次のスケジュールチェック時に上書きされます。
              </p>
            </>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
