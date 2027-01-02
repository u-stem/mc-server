'use client';

import { useRouter } from 'next/navigation';
import { use, useCallback, useEffect, useState } from 'react';
import { Accordion } from '@/components/Accordion';
import { BasicSettingsTab } from '@/components/BasicSettingsTab';
import { Button } from '@/components/Button';
import { Frown } from '@/components/Icons';
import { LoadingState } from '@/components/LoadingState';
import { PageHeader } from '@/components/PageHeader';
import { ServerPropertiesTab } from '@/components/ServerPropertiesTab';
import { StatePanel } from '@/components/StatePanel';
import { StatusBadge } from '@/components/StatusBadge';
import { VersionTab } from '@/components/VersionTab';
import {
  LABEL_BACK_TO_DASHBOARD,
  MSG_SERVER_NOT_FOUND,
  MSG_SERVER_NOT_FOUND_DESC,
} from '@/lib/messages';
import type { ApiResponse, ServerDetails } from '@/types';

interface PageProps {
  params: Promise<{ serverId: string }>;
}

export default function EditServerPage({ params }: PageProps) {
  const router = useRouter();
  const { serverId } = use(params);

  const [server, setServer] = useState<ServerDetails | null>(null);
  const [initializing, setInitializing] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServer = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}`);
      const data: ApiResponse<ServerDetails> = await res.json();

      if (data.success && data.data) {
        setServer(data.data);
        setError(null);
      } else {
        setError('サーバーが見つかりません');
      }
    } catch {
      setError('サーバーの読み込みに失敗しました');
    } finally {
      setInitializing(false);
    }
  }, [serverId]);

  useEffect(() => {
    fetchServer();
  }, [fetchServer]);

  if (initializing) {
    return <LoadingState />;
  }

  if (error || !server) {
    return (
      <StatePanel
        role="alert"
        icon={<Frown className="h-6 w-6" />}
        title={MSG_SERVER_NOT_FOUND}
        description={error || MSG_SERVER_NOT_FOUND_DESC}
        actions={<Button onClick={() => router.push('/')}>{LABEL_BACK_TO_DASHBOARD}</Button>}
      />
    );
  }

  return (
    <div className="max-w-4xl mx-auto">
      <PageHeader
        title="サーバー編集"
        backHref={`/servers/${serverId}`}
        status={<StatusBadge running={server.status.running} />}
        description={<span className="wrap-anywhere">{server.name}</span>}
      />

      <div className="space-y-3">
        {/* 基本設定 */}
        <Accordion title="基本設定" defaultOpen>
          <BasicSettingsTab
            serverId={serverId}
            server={server}
            onUpdate={fetchServer}
            variant="plain"
          />
        </Accordion>

        {/* サーバー設定 */}
        <Accordion title="サーバー設定（server.properties）">
          <ServerPropertiesTab
            serverId={serverId}
            serverRunning={server.status.running}
            variant="plain"
          />
        </Accordion>

        {/* バージョン */}
        <Accordion title={`バージョン管理（${server.type} ${server.version}）`}>
          <VersionTab
            serverId={serverId}
            currentVersion={server.version}
            serverType={server.type}
            onVersionUpdated={(newVersion) => {
              setServer((prev) => (prev ? { ...prev, version: newVersion } : null));
            }}
            variant="plain"
          />
        </Accordion>
      </div>
    </div>
  );
}
