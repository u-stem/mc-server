'use client';

import { useCallback, useEffect, useState } from 'react';
import type { ApiResponse, AutomationConfig, ServerType } from '@/types';
import { DEFAULT_AUTOMATION_CONFIG } from '@/types';
import { AutoBackupSettings } from './AutoBackupSettings';
import { Card } from './Card';
import { DiscordSettings } from './DiscordSettings';
import { HealthCheckSettings } from './HealthCheckSettings';
import { LoadingState } from './LoadingState';
import { PluginUpdateSettings } from './PluginUpdateSettings';
import { useToast } from './Toast';

interface AutomationSettingsProps {
  serverId: string;
  serverType: ServerType;
}

export function AutomationSettings({ serverId, serverType }: AutomationSettingsProps) {
  const { addToast } = useToast();
  const [config, setConfig] = useState<AutomationConfig>(DEFAULT_AUTOMATION_CONFIG);
  const [loading, setLoading] = useState(true);

  const fetchConfig = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/automation`);
      const data: ApiResponse<AutomationConfig> = await res.json();

      if (data.success && data.data) {
        setConfig(data.data);
      }
    } catch (error) {
      console.error('Failed to fetch automation config:', error);
      addToast('error', 'オートメーション設定の取得に失敗しました');
    } finally {
      setLoading(false);
    }
  }, [serverId, addToast]);

  useEffect(() => {
    fetchConfig();
  }, [fetchConfig]);

  const saveConfig = async (updates: Partial<AutomationConfig>) => {
    try {
      const res = await fetch(`/api/servers/${serverId}/automation`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updates),
      });

      const data: ApiResponse<AutomationConfig> = await res.json();

      if (data.success && data.data) {
        setConfig(data.data);
        addToast('success', '設定を保存しました');
        return true;
      } else {
        addToast('error', data.error || '保存に失敗しました');
        return false;
      }
    } catch {
      addToast('error', '保存に失敗しました');
      return false;
    }
  };

  if (loading) {
    return (
      <Card>
        <LoadingState compact />
      </Card>
    );
  }

  // プラグインサーバーかどうかを判定
  const isPluginServer = ['SPIGOT', 'PAPER', 'PURPUR', 'FOLIA'].includes(serverType);

  return (
    <div className="space-y-4">
      <DiscordSettings
        serverId={serverId}
        config={config.discord}
        onSave={(discord) => saveConfig({ discord })}
      />

      <AutoBackupSettings config={config.backup} onSave={(backup) => saveConfig({ backup })} />

      <HealthCheckSettings
        serverId={serverId}
        serverType={serverType}
        config={config.healthCheck}
        onSave={(healthCheck) => saveConfig({ healthCheck })}
      />

      {isPluginServer && (
        <PluginUpdateSettings
          serverId={serverId}
          config={config.pluginUpdate}
          onSave={(pluginUpdate) => saveConfig({ pluginUpdate })}
        />
      )}
    </div>
  );
}
