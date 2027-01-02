'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { EXTERNAL_URLS, PLUGIN_DOCS } from '@/lib/constants';
import { MSG_DRAG_DROP_JAR, MSG_NO_PLUGINS } from '@/lib/messages';
import { formatDate, formatFilename, formatSize, isJarFile } from '@/lib/utils';
import type { ApiResponse, PluginInfo } from '@/types';
import { Alert } from './Alert';
import { Button } from './Button';
import { Card, CardContent, CardHeader } from './Card';
import { InlineCode } from './CodeBlock';
import { ConfirmDialog } from './ConfirmDialog';
import { DropZone } from './DropZone';
import { EmptyState } from './EmptyState';
import { Check, Plug } from './Icons';
import { ListRow } from './ListRow';
import { LoadingState } from './LoadingState';
import { Tag } from './Tag';
import { TextLink } from './TextLink';
import { ToggleTrack } from './Toggle';

// おすすめプラグインの定義（クライアント側用）
const RECOMMENDED_PLUGINS = [
  {
    id: 'spark',
    name: 'Spark',
    description: 'パフォーマンス監視・プロファイラ。サーバーの負荷原因を特定できます。',
    category: 'performance' as const,
    commands: ['/spark profiler', '/spark tps', '/spark health'],
    docsUrl: PLUGIN_DOCS.SPARK,
  },
  {
    id: 'luckperms',
    name: 'LuckPerms',
    description: '権限管理プラグイン。プレイヤーの権限を細かく設定できます。',
    category: 'management' as const,
    commands: ['/lp editor', '/lp user <name> info', '/lp group <name> info'],
    docsUrl: PLUGIN_DOCS.LUCK_PERMS,
  },
  {
    id: 'chunky',
    name: 'Chunky',
    description: 'ワールド事前生成ツール。探索時のラグを軽減できます。',
    category: 'performance' as const,
    commands: ['/chunky start', '/chunky radius <blocks>', '/chunky pause'],
    docsUrl: PLUGIN_DOCS.CHUNKY,
  },
  {
    id: 'geyser',
    name: 'GeyserMC',
    description:
      '統合版（Bedrock）プレイヤーがJava版サーバーに参加可能に。スマホ/Switch/Xbox/PS等からの接続をサポート。',
    category: 'crossplay' as const,
    commands: ['/geyser reload', '/geyser version'],
    docsUrl: PLUGIN_DOCS.GEYSER,
  },
  {
    id: 'floodgate',
    name: 'Floodgate',
    description: 'GeyserMCと併用。統合版プレイヤーがJava版アカウント無しで参加可能に。',
    category: 'crossplay' as const,
    commands: ['/floodgate whitelist add <name>'],
    docsUrl: PLUGIN_DOCS.FLOODGATE,
  },
];

interface PluginManagerProps {
  serverId: string;
  serverRunning?: boolean;
}

export function PluginManager({ serverId, serverRunning = false }: PluginManagerProps) {
  const [plugins, setPlugins] = useState<PluginInfo[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [toggling, setToggling] = useState<string | null>(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [installing, setInstalling] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const fetchPlugins = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}/plugins`);
      const data: ApiResponse<PluginInfo[]> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch plugins');
      }

      setPlugins(data.data || []);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [serverId]);

  useEffect(() => {
    fetchPlugins();
  }, [fetchPlugins]);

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

        const res = await fetch(`/api/servers/${serverId}/plugins`, {
          method: 'POST',
          body: formData,
        });

        const data: ApiResponse<PluginInfo> = await res.json();

        if (!data.success) {
          throw new Error(data.error || `Failed to upload ${file.name}`);
        }
      }

      await fetchPlugins();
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
      const res = await fetch(
        `/api/servers/${serverId}/plugins/${encodeURIComponent(deleteTarget)}`,
        {
          method: 'DELETE',
        }
      );

      const data: ApiResponse<{ deleted: boolean }> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to delete plugin');
      }

      await fetchPlugins();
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
      const res = await fetch(`/api/servers/${serverId}/plugins/${encodeURIComponent(filename)}`, {
        method: 'PATCH',
      });

      const data: ApiResponse<PluginInfo> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to toggle plugin');
      }

      await fetchPlugins();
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

  const handleInstallRecommended = async (pluginId: string) => {
    setInstalling(pluginId);
    setError(null);

    try {
      const res = await fetch(`/api/servers/${serverId}/plugins/install`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ pluginId }),
      });

      const data: ApiResponse<PluginInfo> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to install plugin');
      }

      await fetchPlugins();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setInstalling(null);
    }
  };

  // インストール済みかどうかをチェック（ファイル名の一部で判定）
  const isPluginInstalled = (pluginId: string) => {
    const lowerPluginId = pluginId.toLowerCase();
    return plugins.some((p) => p.filename.toLowerCase().includes(lowerPluginId));
  };

  return (
    <>
      <Card>
        <CardHeader
          title="プラグイン管理"
          description={
            <>
              {plugins.length} 件のプラグイン（{plugins.filter((p) => p.enabled).length} 件有効）
            </>
          }
          actions={
            <div>
              <input
                ref={fileInputRef}
                id="plugin-file-input"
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
                プラグインをアップロード
              </Button>
            </div>
          }
        />
        <CardContent>
          {serverRunning && (
            <Alert variant="warning">
              サーバーが起動中です。プラグインの変更を反映するにはサーバーを再起動してください。
            </Alert>
          )}

          {error && <Alert variant="error">{error}</Alert>}

          <DropZone
            htmlFor="plugin-file-input"
            active={isDragOver}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
          >
            <p className="text-fg-soft">{MSG_DRAG_DROP_JAR}</p>
            <p className="mt-2 text-xs">
              プラグインは <TextLink href={EXTERNAL_URLS.HANGAR}>Hangar</TextLink> や{' '}
              <TextLink href={EXTERNAL_URLS.SPIGOT_MC}>SpigotMC</TextLink> や{' '}
              <TextLink href={EXTERNAL_URLS.MODRINTH_PLUGINS}>Modrinth</TextLink>{' '}
              からダウンロードできます
            </p>
          </DropZone>

          {loading ? (
            <LoadingState compact />
          ) : plugins.length === 0 ? (
            <EmptyState message={MSG_NO_PLUGINS} />
          ) : (
            <ul className="space-y-2">
              {plugins.map((plugin) => (
                <ListRow
                  key={plugin.filename}
                  icon={<Plug />}
                  title={formatFilename(plugin.filename)}
                  muted={!plugin.enabled}
                  meta={
                    <>
                      {formatDate(plugin.modifiedAt)} · {formatSize(plugin.size)}
                    </>
                  }
                  actions={
                    <>
                      <button
                        type="button"
                        onClick={() => handleToggle(plugin.filename)}
                        disabled={toggling === plugin.filename}
                        className="rounded-full disabled:opacity-50"
                        title={plugin.enabled ? '無効にする' : '有効にする'}
                      >
                        <ToggleTrack checked={plugin.enabled} />
                      </button>
                      <Button variant="danger" onClick={() => setDeleteTarget(plugin.filename)}>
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

      <Card className="mt-4">
        <CardHeader title="おすすめプラグイン" description="ワンクリックでインストールできます" />
        <CardContent>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {RECOMMENDED_PLUGINS.map((plugin) => {
              const installed = isPluginInstalled(plugin.id);
              return (
                <div
                  key={plugin.id}
                  className={`flex h-full flex-col rounded-md border bg-raised p-4 ${
                    installed ? 'border-accent/40' : 'border-line'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <h4 className="text-sm font-semibold">{plugin.name}</h4>
                        <Tag>
                          {plugin.category === 'performance'
                            ? 'パフォーマンス'
                            : plugin.category === 'crossplay'
                              ? 'クロスプレイ'
                              : '管理'}
                        </Tag>
                      </div>
                      <p className="text-xs text-fg-muted mt-1">{plugin.description}</p>
                    </div>
                  </div>

                  {installed ? (
                    <div className="mt-3 space-y-2">
                      <div className="flex items-center gap-1 text-xs text-accent">
                        <Check aria-hidden="true" className="h-4 w-4" />
                        インストール済み
                      </div>
                      <div className="pt-2 border-t border-line">
                        <p className="text-xs text-fg-muted mb-1">主なコマンド:</p>
                        <div className="flex flex-wrap gap-1">
                          {plugin.commands.slice(0, 2).map((cmd) => (
                            <InlineCode key={cmd} className="text-xs">
                              {cmd}
                            </InlineCode>
                          ))}
                        </div>
                        <p className="mt-2 text-xs">
                          <TextLink href={plugin.docsUrl}>ドキュメントを見る</TextLink>
                        </p>
                      </div>
                    </div>
                  ) : (
                    <div className="mt-auto pt-4">
                      <Button
                        variant="secondary"
                        onClick={() => handleInstallRecommended(plugin.id)}
                        loading={installing === plugin.id}
                        disabled={installing !== null}
                      >
                        インストール
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
          <p className="text-xs text-fg-muted mt-4">
            プラグインは <TextLink href={EXTERNAL_URLS.MODRINTH_PLUGINS}>Modrinth</TextLink>{' '}
            からダウンロードされます
          </p>
        </CardContent>
      </Card>

      <ConfirmDialog
        open={deleteTarget !== null}
        title="プラグインを削除"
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
