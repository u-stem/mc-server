'use client';

import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useCallback, useEffect, useState } from 'react';
import { Button } from '@/components/Button';
import { AlertTriangle, HelpCircle, Server } from '@/components/Icons';
import { LoadingState } from '@/components/LoadingState';
import { PageHeader } from '@/components/PageHeader';
import { ServerCard } from '@/components/ServerCard';
import { StatePanel } from '@/components/StatePanel';
import { POLLING_INTERVAL_DASHBOARD } from '@/lib/constants';
import { LABEL_RETRY, MSG_ERROR_OCCURRED } from '@/lib/messages';
import type { ApiResponse, ServerDetails } from '@/types';

export default function Dashboard() {
  const router = useRouter();
  const [servers, setServers] = useState<ServerDetails[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchServers = useCallback(async () => {
    try {
      const res = await fetch('/api/servers');
      const data: ApiResponse<ServerDetails[]> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch servers');
      }

      setServers(data.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchServers();

    // 定期的に自動更新
    const interval = setInterval(fetchServers, POLLING_INTERVAL_DASHBOARD);
    return () => clearInterval(interval);
  }, [fetchServers]);

  if (loading) {
    return <LoadingState message="サーバーを読み込み中..." />;
  }

  if (error) {
    return (
      <StatePanel
        role="alert"
        tone="danger"
        icon={<AlertTriangle className="h-6 w-6" />}
        title={MSG_ERROR_OCCURRED}
        description={error}
        actions={<Button onClick={fetchServers}>{LABEL_RETRY}</Button>}
      />
    );
  }

  const isEmpty = servers.length === 0;
  const createButton = <Button onClick={() => router.push('/servers/new')}>新規作成</Button>;

  return (
    <div>
      <PageHeader
        title="ダッシュボード"
        description={`${servers.length} 件のサーバー`}
        actions={
          <>
            <Link
              href="/help"
              className="flex min-h-10 items-center gap-1.5 rounded-md px-3 text-sm text-fg-soft transition-colors hover:bg-raised hover:text-fg"
            >
              <HelpCircle aria-hidden="true" className="h-4 w-4" />
              ヘルプ
            </Link>
            {!isEmpty && createButton}
          </>
        }
      />

      {isEmpty ? (
        <StatePanel
          icon={<Server className="h-6 w-6" />}
          title="サーバーがまだ登録されていません"
          description="最初のサーバーを作成すると、ここで起動や停止ができます。"
          actions={createButton}
        />
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {servers.map((server) => (
            <ServerCard key={server.id} server={server} onRefresh={fetchServers} />
          ))}
        </div>
      )}
    </div>
  );
}
