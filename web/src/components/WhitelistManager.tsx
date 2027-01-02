'use client';

import { useCallback, useEffect, useState } from 'react';
import { MSG_NO_PLAYERS } from '@/lib/messages';
import type { ApiResponse, WhitelistEntry } from '@/types';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { ConfirmDialog } from './ConfirmDialog';
import { EmptyState } from './EmptyState';
import { User } from './Icons';
import { Input } from './Input';
import { ListRow } from './ListRow';
import { LoadingState } from './LoadingState';
import { useToast } from './Toast';

interface WhitelistManagerProps {
  serverId: string;
}

export function WhitelistManager({ serverId }: WhitelistManagerProps) {
  const { addToast } = useToast();
  const [players, setPlayers] = useState<WhitelistEntry[]>([]);
  const [loading, setLoading] = useState(true);
  const [adding, setAdding] = useState(false);
  const [removing, setRemoving] = useState<string | null>(null);
  const [playerToRemove, setPlayerToRemove] = useState<string | null>(null);
  const [newPlayer, setNewPlayer] = useState('');

  const fetchWhitelist = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/whitelist`);
      const data: ApiResponse<WhitelistEntry[]> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch whitelist');
      }

      setPlayers(data.data || []);
    } catch (err) {
      addToast('error', 'ホワイトリストの取得に失敗しました');
      console.error(err);
    } finally {
      setLoading(false);
    }
  }, [serverId, addToast]);

  useEffect(() => {
    fetchWhitelist();
  }, [fetchWhitelist]);

  const handleAdd = async (e: React.FormEvent) => {
    e.preventDefault();
    const playerName = newPlayer.trim();
    if (!playerName || adding) return;

    setAdding(true);

    try {
      const res = await fetch(`/api/servers/${serverId}/whitelist`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: playerName }),
      });

      const data: ApiResponse = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to add player');
      }

      addToast('success', `${playerName} をホワイトリストに追加しました`);
      setNewPlayer('');
      await fetchWhitelist();
    } catch (err) {
      console.error('Whitelist add error:', err);
      const message = err instanceof Error ? err.message : 'プレイヤーの追加に失敗しました';
      addToast('error', message);
    } finally {
      setAdding(false);
    }
  };

  const handleRemove = async (name: string) => {
    if (removing) return;
    setRemoving(name);

    try {
      const res = await fetch(`/api/servers/${serverId}/whitelist/${encodeURIComponent(name)}`, {
        method: 'DELETE',
      });

      const data: ApiResponse = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to remove player');
      }

      addToast('success', `${name} をホワイトリストから削除しました`);
      await fetchWhitelist();
    } catch (err) {
      console.error('Whitelist remove error:', err);
      const message = err instanceof Error ? err.message : 'プレイヤーの削除に失敗しました';
      addToast('error', message);
    } finally {
      setRemoving(null);
      setPlayerToRemove(null);
    }
  };

  return (
    <>
      <Card>
        <CardHeader title="ホワイトリスト" description={<>{players.length} 人のプレイヤー</>} />
        <CardContent>
          <form onSubmit={handleAdd} className="flex gap-2 mb-4">
            <Input
              placeholder="プレイヤー名"
              value={newPlayer}
              onChange={(e) => setNewPlayer(e.target.value)}
              disabled={adding}
              className="flex-1"
            />
            <Button type="submit" loading={adding} disabled={!newPlayer.trim()}>
              追加
            </Button>
          </form>

          {loading ? (
            <LoadingState compact />
          ) : players.length === 0 ? (
            <EmptyState message={MSG_NO_PLAYERS} />
          ) : (
            <ul className="space-y-2">
              {players.map((player) => (
                <ListRow
                  key={player.name}
                  icon={<User />}
                  title={player.name}
                  actions={
                    <Button
                      variant="danger"
                      onClick={() => setPlayerToRemove(player.name)}
                      loading={removing === player.name}
                      disabled={removing !== null}
                    >
                      削除
                    </Button>
                  }
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={playerToRemove !== null}
        title="プレイヤーを削除しますか？"
        message={`${playerToRemove} をホワイトリストから削除します。このプレイヤーはサーバーに接続できなくなります。`}
        confirmLabel="削除する"
        variant="danger"
        loading={removing !== null}
        onConfirm={() => playerToRemove && handleRemove(playerToRemove)}
        onCancel={() => setPlayerToRemove(null)}
      />
    </>
  );
}
