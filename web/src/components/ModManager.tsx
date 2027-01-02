'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { EXTERNAL_URLS } from '@/lib/constants';
import { MSG_DRAG_DROP_JAR, MSG_NO_MODS } from '@/lib/messages';
import { formatDate, formatFilename, formatSize, isJarFile } from '@/lib/utils';
import type { ApiResponse, ModInfo } from '@/types';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { ConfirmDialog } from './ConfirmDialog';
import { DropZone } from './DropZone';
import { EmptyState } from './EmptyState';
import { Blocks } from './Icons';
import { ListRow } from './ListRow';
import { LoadingState } from './LoadingState';
import { TextLink } from './TextLink';
import { ToggleTrack } from './Toggle';

interface ModManagerProps {
  serverId: string;
  serverRunning?: boolean;
}

export function ModManager({ serverId, serverRunning = false }: ModManagerProps) {
  const [mods, setMods] = useState<ModInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchMods = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/mods`);
      const data: ApiResponse<ModInfo[]> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch mods');
      }

      setMods(data.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [serverId]);

  useEffect(() => {
    fetchMods();
  }, [fetchMods]);

  const handleUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      for (const file of Array.from(files)) {
        if (!isJarFile(file.name)) {
          throw new Error(`${file.name} は .jar ファイルではありません`);
        }

        const formData = new FormData();
        formData.append('file', file);

        const res = await fetch(`/api/servers/${serverId}/mods`, {
          method: 'POST',
          body: formData,
        });

        const data: ApiResponse<ModInfo> = await res.json();

        if (!data.success) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
      }

      await fetchMods();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setUploading(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    setDeleting(true);
    setError(null);

    try {
      const res = await fetch(`/api/servers/${serverId}/mods/${encodeURIComponent(deleteTarget)}`, {
        method: 'DELETE',
      });

      const data: ApiResponse<{ deleted: boolean }> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to delete mod');
      }

      await fetchMods();
      setDeleteTarget(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setDeleting(false);
    }
  };

  const handleToggle = async (filename: string) => {
    setToggling(filename);
    setError(null);

    try {
      const res = await fetch(`/api/servers/${serverId}/mods/${encodeURIComponent(filename)}`, {
        method: 'PATCH',
      });

      const data: ApiResponse<ModInfo> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to toggle mod');
      }

      await fetchMods();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setToggling(null);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    handleUpload(e.dataTransfer.files);
  };

  return (
    <>
      <Card>
        <CardHeader
          title="Mod管理"
          description={
            <>
              {mods.length} 件のMod（{mods.filter((m) => m.enabled).length} 件有効）
            </>
          }
          actions={
            <div>
              <input
                ref={fileInputRef}
                id="mod-file-input"
                type="file"
                accept=".jar"
                multiple
                className="hidden"
                onChange={(e) => handleUpload(e.target.files)}
              />
              <Button
                onClick={() => fileInputRef.current?.click()}
                loading={uploading}
                disabled={uploading}
              >
                Modをアップロード
              </Button>
            </div>
          }
        />
        <CardContent>
          {serverRunning && (
            <Alert variant="warning">
              サーバーが起動中です。Modの変更を反映するにはサーバーを再起動してください。
            </Alert>
          )}

          {error && <Alert variant="error">{error}</Alert>}

          <DropZone
            htmlFor="mod-file-input"
            active={isDragOver}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <p className="text-fg-soft">{MSG_DRAG_DROP_JAR}</p>
            <p className="mt-2 text-xs">
              Modは <TextLink href={EXTERNAL_URLS.MODRINTH_MODS}>Modrinth</TextLink> や{' '}
              <TextLink href={EXTERNAL_URLS.CURSE_FORGE}>CurseForge</TextLink>{' '}
              からダウンロードできます
            </p>
          </DropZone>

          {loading ? (
            <LoadingState compact />
          ) : mods.length === 0 ? (
            <EmptyState message={MSG_NO_MODS} />
          ) : (
            <ul className="space-y-2">
              {mods.map((mod) => (
                <ListRow
                  key={mod.filename}
                  icon={<Blocks />}
                  title={formatFilename(mod.filename)}
                  muted={!mod.enabled}
                  meta={
                    <>
                      {formatDate(mod.modifiedAt)} · {formatSize(mod.size)}
                    </>
                  }
                  actions={
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggle(mod.filename)}
                        disabled={toggling === mod.filename}
                        className="rounded-full disabled:opacity-50"
                        title={mod.enabled ? '無効にする' : '有効にする'}
                      >
                        <ToggleTrack checked={mod.enabled} />
                      </button>
                      <Button variant="danger" onClick={() => setDeleteTarget(mod.filename)}>
                        削除
                      </Button>
                    </>
                  }
                />
              ))}
            </ul>
          )}
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Modを削除"
        message={`${deleteTarget ? formatFilename(deleteTarget) : ''} を削除しますか？この操作は取り消せません。`}
        confirmLabel="削除"
        variant="danger"
        loading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
}
