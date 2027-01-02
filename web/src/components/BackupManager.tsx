'use client';

import { useCallback, useEffect, useState } from 'react';
import { MSG_NO_BACKUPS } from '@/lib/messages';
import { formatDate, formatSize } from '@/lib/utils';
import type { ApiResponse, BackupInfo } from '@/types';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { EmptyState } from './EmptyState';
import { Archive } from './Icons';
import { ListRow } from './ListRow';
import { LoadingState } from './LoadingState';

interface BackupManagerProps {
  serverId: string;
}

export function BackupManager({ serverId }: BackupManagerProps) {
  const [backups, setBackups] = useState<BackupInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const fetchBackups = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/backups`);
      const data: ApiResponse<BackupInfo[]> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch backups');
      }

      setBackups(data.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [serverId]);

  useEffect(() => {
    fetchBackups();
  }, [fetchBackups]);

  const handleCreate = async () => {
    setCreating(true);
    setError(null);

    try {
      const res = await fetch(`/api/servers/${serverId}/backups`, {
        method: 'POST',
      });

      const data: ApiResponse<BackupInfo> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to create backup');
      }

      await fetchBackups();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setCreating(false);
    }
  };

  return (
    <Card>
      <CardHeader
        title="バックアップ"
        description={<>{backups.length} 件のバックアップ</>}
        actions={
          <Button onClick={handleCreate} loading={creating} disabled={creating}>
            バックアップ作成
          </Button>
        }
      />
      <CardContent>
        {error && <Alert variant="error">{error}</Alert>}

        {loading ? (
          <LoadingState compact />
        ) : backups.length === 0 ? (
          <EmptyState message={MSG_NO_BACKUPS} />
        ) : (
          <ul className="space-y-2">
            {backups.map((backup) => (
              <ListRow
                key={backup.id}
                icon={<Archive />}
                title={backup.filename}
                meta={
                  <>
                    {formatDate(backup.createdAt)} · {formatSize(backup.size)}
                  </>
                }
              />
            ))}
          </ul>
        )}
      </CardContent>
    </Card>
  );
}
