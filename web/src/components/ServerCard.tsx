'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, useState } from 'react';
import { UI_ACTION_DELAY_MS } from '@/lib/constants';
import type { ServerDetails } from '@/types';
import { Button } from './Button';
import { Card } from './Card';
import { ConfirmDialog } from './ConfirmDialog';
import { StatusBadge } from './StatusBadge';
import { StatValue } from './StatValue';
import { useToast } from './Toast';

interface ServerCardProps {
  server: ServerDetails;
  onRefresh: () => void;
}

function CardStat({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="min-w-0">
      <dt className="text-xs text-fg-muted">{label}</dt>
      <dd className="mt-0.5 text-sm text-fg-soft tabular-nums wrap-anywhere">{children}</dd>
    </div>
  );
}

export function ServerCard({ server, onRefresh }: ServerCardProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const [loading, setLoading] = useState<'start' | 'stop' | null>(null);
  const [showStopConfirm, setShowStopConfirm] = useState(false);

  const handleStart = async () => {
    setLoading('start');
    try {
      const res = await fetch(`/api/servers/${server.id}/start`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to start');
      addToast('success', `${server.name} を起動しています...`);
      setTimeout(onRefresh, UI_ACTION_DELAY_MS);
    } catch (error) {
      console.error('Failed to start server:', error);
      addToast('error', 'サーバーの起動に失敗しました');
    } finally {
      setLoading(null);
    }
  };

  const handleStop = async () => {
    setLoading('stop');
    try {
      const res = await fetch(`/api/servers/${server.id}/stop`, {
        method: 'POST',
      });
      if (!res.ok) throw new Error('Failed to stop');
      addToast('success', `${server.name} を停止しました`);
      setTimeout(onRefresh, UI_ACTION_DELAY_MS);
    } catch (error) {
      console.error('Failed to stop server:', error);
      addToast('error', 'サーバーの停止に失敗しました');
    } finally {
      setLoading(null);
      setShowStopConfirm(false);
    }
  };

  return (
    <>
      <Card as="article" className="flex flex-col">
        <div className="flex flex-1 flex-col p-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusBadge running={server.status.running} />
            <p className="text-sm text-fg-muted">
              {server.type} {server.version}
            </p>
          </div>
          <h3 className="mt-3 mb-5 text-xl leading-snug font-semibold wrap-anywhere">
            {server.name}
          </h3>
          <div className="mt-auto grid grid-cols-2 gap-2">
            {server.status.running ? (
              <Button
                variant="danger"
                onClick={() => setShowStopConfirm(true)}
                loading={loading === 'stop'}
                disabled={loading !== null}
              >
                停止
              </Button>
            ) : (
              <Button
                variant="primary"
                onClick={handleStart}
                loading={loading === 'start'}
                disabled={loading !== null}
              >
                起動
              </Button>
            )}
            <Button variant="secondary" onClick={() => router.push(`/servers/${server.id}`)}>
              詳細
            </Button>
          </div>
        </div>
        <dl className="grid grid-cols-2 gap-x-4 gap-y-3 border-t border-line px-5 py-4">
          <CardStat label="ポート">{server.port}</CardStat>
          <CardStat label="プレイヤー">
            {server.status.players.online} / {server.maxPlayers}
          </CardStat>
          <CardStat label="メモリ">{server.memory}</CardStat>
          <CardStat label="稼働時間">
            <StatValue value={server.status.uptime} />
          </CardStat>
        </dl>
      </Card>

      <ConfirmDialog
        open={showStopConfirm}
        title="サーバーを停止しますか？"
        message={`${server.name} を停止します。接続中のプレイヤーは切断されます。`}
        confirmLabel="停止する"
        variant="danger"
        loading={loading === 'stop'}
        onConfirm={handleStop}
        onCancel={() => setShowStopConfirm(false)}
      />
    </>
  );
}
