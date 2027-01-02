'use client';

import { useRouter } from 'next/navigation';
import { type ReactNode, use, useCallback, useEffect, useState } from 'react';
import { Alert } from '@/components/Alert';
import { AutomationSettings } from '@/components/AutomationSettings';
import { BackupManager } from '@/components/BackupManager';
import { BasicSettingsTab } from '@/components/BasicSettingsTab';
import { Button } from '@/components/Button';
import { Card, CardContent, CardHeader } from '@/components/Card';
import { CodeBlock } from '@/components/CodeBlock';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { Console } from '@/components/Console';
import { DetailList, DetailRow } from '@/components/DetailList';
import { HelpPage } from '@/components/HelpPage';
import { Blocks, Frown } from '@/components/Icons';
import { LoadingState } from '@/components/LoadingState';
import { ModManager } from '@/components/ModManager';
import { PageHeader } from '@/components/PageHeader';
import { PlayerManager } from '@/components/PlayerManager';
import { PluginManager } from '@/components/PluginManager';
import { ScheduleSettings } from '@/components/ScheduleSettings';
import { ServerPropertiesTab } from '@/components/ServerPropertiesTab';
import { StatePanel } from '@/components/StatePanel';
import { StatusBadge } from '@/components/StatusBadge';
import { StatValue } from '@/components/StatValue';
import { useToast } from '@/components/Toast';
import { VersionTab } from '@/components/VersionTab';
import { WhitelistManager } from '@/components/WhitelistManager';
import { WorldImport } from '@/components/WorldImport';
import { useTailscaleIp } from '@/hooks/useTailscaleIp';
import { POLLING_INTERVAL_STATUS, UI_SERVER_REFRESH_DELAY_MS } from '@/lib/constants';
import {
  LABEL_BACK_TO_DASHBOARD,
  MSG_SERVER_NOT_FOUND,
  MSG_SERVER_NOT_FOUND_DESC,
} from '@/lib/messages';
import type { ApiResponse, ModInfo, PluginInfo, ServerDetails, TpsInfo } from '@/types';
import { getPresetById, isBedrockServer, isModServer, isPluginServer, supportsTps } from '@/types';

interface PageProps {
  params: Promise<{ serverId: string }>;
}

// TPSに応じた色クラスを返す
function getTpsColorClass(tps: number): string {
  if (tps >= 19.5) return 'text-accent';
  if (tps >= 18) return 'text-warning';
  return 'text-danger';
}

// TPS表示コンポーネント
function TpsDisplay({ tps }: { tps: TpsInfo }) {
  return (
    <span className="flex flex-wrap items-baseline gap-x-1.5">
      <span className={getTpsColorClass(tps.tps1m)}>{tps.tps1m.toFixed(1)}</span>
      <span className="text-xs font-normal text-fg-muted">
        ({tps.tps5m.toFixed(1)}, {tps.tps15m.toFixed(1)})
      </span>
    </span>
  );
}

interface OverviewStatProps {
  label: string;
  hint?: string;
  children: ReactNode;
}

// 概要の計測値の1マス。奇数個で余る最後のマスは、狭い幅では2列分に広げる
function OverviewStat({ label, hint, children }: OverviewStatProps) {
  return (
    <div className="min-w-0 bg-surface px-4 py-3.5 max-lg:last:odd:col-span-2 sm:px-5">
      <dt className="text-xs text-fg-muted">
        {label}
        {hint && <span className="ml-1">{hint}</span>}
      </dt>
      <dd className="mt-1 text-lg font-semibold tabular-nums wrap-anywhere">{children}</dd>
    </div>
  );
}

type TabId =
  | 'overview'
  | 'console'
  | 'players'
  | 'mods'
  | 'backups'
  | 'settings'
  | 'properties'
  | 'version'
  | 'schedule'
  | 'automation'
  | 'help';

interface Tab {
  id: TabId;
  label: string;
  show?: boolean;
}

export default function ServerDetailPage({ params }: PageProps) {
  const router = useRouter();
  const { addToast } = useToast();
  const { serverId } = use(params);
  const [server, setServer] = useState<ServerDetails | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState<'start' | 'stop' | 'delete' | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showStopConfirm, setShowStopConfirm] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>('overview');
  const { ip: tailscaleIp } = useTailscaleIp();
  const [modCount, setModCount] = useState<number | null>(null);
  const [pluginCount, setPluginCount] = useState<number | null>(null);

  const fetchServer = useCallback(async () => {
    try {
      const res = await fetch(`/api/servers/${serverId}`);
      const data: ApiResponse<ServerDetails> = await res.json();

      if (!data.success) {
        throw new Error(data.error || 'Failed to fetch server');
      }

      setServer(data.data || null);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unknown error');
    } finally {
      setLoading(false);
    }
  }, [serverId]);

  useEffect(() => {
    fetchServer();
    const interval = setInterval(fetchServer, POLLING_INTERVAL_STATUS);
    return () => clearInterval(interval);
  }, [fetchServer]);

  useEffect(() => {
    async function fetchModCount() {
      if (!server || !isModServer(server.type)) {
        setModCount(null);
        return;
      }
      try {
        const res = await fetch(`/api/servers/${serverId}/mods`);
        const data: ApiResponse<ModInfo[]> = await res.json();
        if (data.success && data.data) {
          setModCount(data.data.length);
        }
      } catch {
        // Mod取得失敗
      }
    }
    fetchModCount();
  }, [server, serverId]);

  useEffect(() => {
    async function fetchPluginCount() {
      if (!server || !isPluginServer(server.type)) {
        setPluginCount(null);
        return;
      }
      try {
        const res = await fetch(`/api/servers/${serverId}/plugins`);
        const data: ApiResponse<PluginInfo[]> = await res.json();
        if (data.success && data.data) {
          setPluginCount(data.data.length);
        }
      } catch {
        // プラグイン取得失敗
      }
    }
    fetchPluginCount();
  }, [server, serverId]);

  const handleStart = async () => {
    setActionLoading('start');
    try {
      const res = await fetch(`/api/servers/${serverId}/start`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to start');
      addToast('success', 'サーバーを起動しています...');
      setTimeout(fetchServer, UI_SERVER_REFRESH_DELAY_MS);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      addToast('error', `起動に失敗しました: ${message}`);
    } finally {
      setActionLoading(null);
    }
  };

  const handleStop = async () => {
    setActionLoading('stop');
    try {
      const res = await fetch(`/api/servers/${serverId}/stop`, { method: 'POST' });
      if (!res.ok) throw new Error('Failed to stop');
      addToast('success', 'サーバーを停止しました');
      setTimeout(fetchServer, UI_SERVER_REFRESH_DELAY_MS);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      addToast('error', `停止に失敗しました: ${message}`);
    } finally {
      setActionLoading(null);
      setShowStopConfirm(false);
    }
  };

  const handleDelete = async () => {
    setActionLoading('delete');
    try {
      const res = await fetch(`/api/servers/${serverId}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete');
      addToast('success', 'サーバーを削除しました');
      router.push('/');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      addToast('error', `削除に失敗しました: ${message}`);
      setActionLoading(null);
      setShowDeleteConfirm(false);
    }
  };

  if (loading) {
    return <LoadingState message="サーバーを読み込み中..." />;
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

  const isBedrock = isBedrockServer(server.type);
  const showModsTab = isModServer(server.type);
  const showPluginsTab = isPluginServer(server.type);
  const preset = getPresetById(server.presetId || 'balanced');

  const getExtensionTabLabel = () => {
    if (showModsTab && showPluginsTab) return 'Mod / プラグイン';
    if (showModsTab) return 'Mod';
    if (showPluginsTab) return 'プラグイン';
    return 'Mod / プラグイン';
  };

  const allTabs: Tab[] = [
    { id: 'overview', label: '概要' },
    { id: 'console', label: 'コンソール', show: !isBedrock }, // BedrockはRCONがないためコンソール非表示
    { id: 'players', label: 'プレイヤー', show: !isBedrock }, // Bedrockはホワイトリスト管理が異なるため非表示
    {
      id: 'mods',
      label: getExtensionTabLabel(),
      show: !isBedrock && (showModsTab || showPluginsTab),
    },
    { id: 'backups', label: 'バックアップ' },
    { id: 'settings', label: '基本設定', show: !isBedrock },
    { id: 'properties', label: 'サーバー設定', show: !isBedrock },
    { id: 'version', label: 'バージョン', show: !isBedrock },
    { id: 'schedule', label: 'スケジュール' },
    { id: 'automation', label: 'オートメーション', show: !isBedrock },
    { id: 'help', label: 'ヘルプ' },
  ];
  const tabs = allTabs.filter((tab) => tab.show !== false);

  return (
    <div>
      <PageHeader
        title={server.name}
        backHref="/"
        section="サーバー詳細"
        status={<StatusBadge running={server.status.running} />}
        description={`${server.type} ${server.version}`}
        actions={
          server.status.running ? (
            <Button
              variant="danger"
              onClick={() => setShowStopConfirm(true)}
              loading={actionLoading === 'stop'}
              disabled={actionLoading !== null}
            >
              停止
            </Button>
          ) : (
            <>
              <Button
                variant="primary"
                onClick={handleStart}
                loading={actionLoading === 'start'}
                disabled={actionLoading !== null}
              >
                起動
              </Button>
              <Button
                variant="danger"
                onClick={() => setShowDeleteConfirm(true)}
                loading={actionLoading === 'delete'}
                disabled={actionLoading !== null}
              >
                削除
              </Button>
            </>
          )
        }
      />

      <div className="mb-6 border-b border-line">
        <div
          className="scroll-hint-x flex gap-1"
          role="tablist"
          aria-label="サーバー管理タブ"
          onKeyDown={(e) => {
            const currentIndex = tabs.findIndex((t) => t.id === activeTab);
            if (e.key === 'ArrowRight') {
              e.preventDefault();
              const nextIndex = (currentIndex + 1) % tabs.length;
              setActiveTab(tabs[nextIndex].id);
              (e.currentTarget.children[nextIndex] as HTMLElement)?.focus();
            } else if (e.key === 'ArrowLeft') {
              e.preventDefault();
              const prevIndex = (currentIndex - 1 + tabs.length) % tabs.length;
              setActiveTab(tabs[prevIndex].id);
              (e.currentTarget.children[prevIndex] as HTMLElement)?.focus();
            } else if (e.key === 'Home') {
              e.preventDefault();
              setActiveTab(tabs[0].id);
              (e.currentTarget.children[0] as HTMLElement)?.focus();
            } else if (e.key === 'End') {
              e.preventDefault();
              setActiveTab(tabs[tabs.length - 1].id);
              (e.currentTarget.children[tabs.length - 1] as HTMLElement)?.focus();
            }
          }}
        >
          {tabs.map((tab) => (
            <button
              type="button"
              key={tab.id}
              id={`tab-${tab.id}`}
              onClick={() => setActiveTab(tab.id)}
              className={`min-h-11 border-b-2 px-3 text-sm whitespace-nowrap transition-colors -outline-offset-2 ${activeTab === tab.id ? 'border-accent font-semibold text-fg' : 'border-transparent text-fg-muted hover:border-line-strong hover:text-fg'}`}
              aria-selected={activeTab === tab.id}
              aria-controls={`tabpanel-${tab.id}`}
              role="tab"
              tabIndex={activeTab === tab.id ? 0 : -1}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <div
          id="tabpanel-overview"
          role="tabpanel"
          aria-labelledby="tab-overview"
          className={activeTab === 'overview' ? '' : 'hidden'}
        >
          <dl
            className={`mb-4 grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line ${
              supportsTps(server.type) ? 'lg:grid-cols-5' : 'lg:grid-cols-4'
            }`}
          >
            <OverviewStat label="プレイヤー">
              {server.status.players.online}
              <span className="ml-1 text-sm font-normal text-fg-muted">/ {server.maxPlayers}</span>
            </OverviewStat>
            <OverviewStat label="稼働時間">
              <StatValue value={server.status.uptime} />
            </OverviewStat>
            <OverviewStat label="CPU">
              <StatValue value={server.status.cpu} />
            </OverviewStat>
            <OverviewStat label="メモリ">
              <StatValue value={server.status.memory?.used} />
            </OverviewStat>
            {supportsTps(server.type) && (
              <OverviewStat label="TPS" hint="1分 (5分, 15分)">
                {server.status.tps ? (
                  <TpsDisplay tps={server.status.tps} />
                ) : (
                  <StatValue value={undefined} />
                )}
              </OverviewStat>
            )}
          </dl>

          <div className="grid items-start gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader title="接続情報" />
              <CardContent>
                {isBedrock && <Alert variant="info">統合版（Bedrock）サーバー - UDP接続</Alert>}
                <DetailList>
                  {tailscaleIp && (
                    <DetailRow label="Tailscale" stacked>
                      <CodeBlock>{`${tailscaleIp}:${server.port}`}</CodeBlock>
                    </DetailRow>
                  )}
                  <DetailRow label="ローカル">localhost:{server.port}</DetailRow>
                  {!isBedrock && <DetailRow label="RCONポート">{server.rconPort}</DetailRow>}
                  {server.geyserPort && (
                    <DetailRow label="GeyserMC (UDP)" stacked>
                      <CodeBlock>{`${server.geyserPort}`}</CodeBlock>
                    </DetailRow>
                  )}
                </DetailList>
              </CardContent>
            </Card>

            <Card>
              <CardHeader title="サーバー情報" />
              <CardContent>
                <DetailList>
                  <DetailRow label="サーバー名">{server.name}</DetailRow>
                  <DetailRow label="エディション">
                    {isBedrock ? '統合版（Bedrock）' : 'Java版'}
                  </DetailRow>
                  <DetailRow label="タイプ">
                    {server.type} {server.version}
                  </DetailRow>
                  {!isBedrock && <DetailRow label="メモリ割り当て">{server.memory}</DetailRow>}
                  <DetailRow label="プリセット">{preset?.name || 'バランス'}</DetailRow>
                  <DetailRow label="最大人数">{server.maxPlayers}人</DetailRow>
                  {!isBedrock && showModsTab && modCount !== null && (
                    <DetailRow label="Mod">
                      <button
                        type="button"
                        onClick={() => setActiveTab('mods')}
                        className="rounded-sm text-accent underline underline-offset-2 hover:text-accent-hover"
                      >
                        {modCount}個インストール済み
                      </button>
                    </DetailRow>
                  )}
                  {!isBedrock && showPluginsTab && pluginCount !== null && (
                    <DetailRow label="プラグイン">
                      <button
                        type="button"
                        onClick={() => setActiveTab('mods')}
                        className="rounded-sm text-accent underline underline-offset-2 hover:text-accent-hover"
                      >
                        {pluginCount}個インストール済み
                      </button>
                    </DetailRow>
                  )}
                </DetailList>
              </CardContent>
            </Card>

            {server.status.players.list.length > 0 && (
              <Card className="lg:col-span-2">
                <CardHeader
                  title={
                    <>
                      オンラインプレイヤー
                      <span className="ml-2 font-normal text-fg-muted">
                        ({server.status.players.online})
                      </span>
                    </>
                  }
                />
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {server.status.players.list.map((name) => (
                      <span
                        key={name}
                        className="rounded-md border border-line bg-raised px-3 py-1.5 text-sm font-medium"
                      >
                        {name}
                      </span>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        </div>

        <div
          id="tabpanel-console"
          role="tabpanel"
          aria-labelledby="tab-console"
          className={activeTab === 'console' ? '' : 'hidden'}
        >
          <Console serverId={serverId} isRunning={server.status.running} />
        </div>

        <div
          id="tabpanel-players"
          role="tabpanel"
          aria-labelledby="tab-players"
          className={activeTab === 'players' ? '' : 'hidden'}
        >
          <div className="grid items-start gap-4 lg:grid-cols-2">
            <WhitelistManager serverId={serverId} />
            <PlayerManager
              serverId={serverId}
              isRunning={server.status.running}
              onlinePlayers={server.status.players.list}
            />
          </div>
        </div>

        <div
          id="tabpanel-mods"
          role="tabpanel"
          aria-labelledby="tab-mods"
          className={activeTab === 'mods' ? '' : 'hidden'}
        >
          {showModsTab && showPluginsTab ? (
            <div className="space-y-4">
              <ModManager serverId={serverId} serverRunning={server.status.running} />
              <PluginManager serverId={serverId} serverRunning={server.status.running} />
            </div>
          ) : showModsTab ? (
            <ModManager serverId={serverId} serverRunning={server.status.running} />
          ) : showPluginsTab ? (
            <PluginManager serverId={serverId} serverRunning={server.status.running} />
          ) : (
            <StatePanel
              icon={<Blocks className="h-6 w-6" />}
              title="拡張機能は使用できません"
              description={
                <>
                  <p>{server.type} サーバーではModやプラグインを使用できません。</p>
                  <p className="mt-3">
                    Modを使用するには Fabric / Forge / NeoForge / Quilt を、
                    プラグインを使用するには Spigot / Paper / Purpur / Folia を選択してください。
                  </p>
                </>
              }
            />
          )}
        </div>

        <div
          id="tabpanel-backups"
          role="tabpanel"
          aria-labelledby="tab-backups"
          className={activeTab === 'backups' ? 'space-y-4' : 'hidden'}
        >
          <BackupManager serverId={serverId} />
          <WorldImport serverId={serverId} serverRunning={server.status.running} />
        </div>

        <div
          id="tabpanel-settings"
          role="tabpanel"
          aria-labelledby="tab-settings"
          className={activeTab === 'settings' ? '' : 'hidden'}
        >
          <BasicSettingsTab serverId={serverId} server={server} onUpdate={fetchServer} />
        </div>

        <div
          id="tabpanel-properties"
          role="tabpanel"
          aria-labelledby="tab-properties"
          className={activeTab === 'properties' ? '' : 'hidden'}
        >
          <ServerPropertiesTab serverId={serverId} serverRunning={server.status.running} />
        </div>

        <div
          id="tabpanel-version"
          role="tabpanel"
          aria-labelledby="tab-version"
          className={activeTab === 'version' ? '' : 'hidden'}
        >
          <VersionTab
            serverId={serverId}
            currentVersion={server.version}
            serverType={server.type}
            onVersionUpdated={(newVersion) => {
              setServer((prev) => (prev ? { ...prev, version: newVersion } : null));
            }}
          />
        </div>

        <div
          id="tabpanel-schedule"
          role="tabpanel"
          aria-labelledby="tab-schedule"
          className={activeTab === 'schedule' ? '' : 'hidden'}
        >
          <ScheduleSettings serverId={serverId} />
        </div>

        <div
          id="tabpanel-automation"
          role="tabpanel"
          aria-labelledby="tab-automation"
          className={activeTab === 'automation' ? '' : 'hidden'}
        >
          <AutomationSettings serverId={serverId} serverType={server.type} />
        </div>

        <div
          id="tabpanel-help"
          role="tabpanel"
          aria-labelledby="tab-help"
          className={activeTab === 'help' ? '' : 'hidden'}
        >
          <HelpPage server={server} />
        </div>
      </div>

      <ConfirmDialog
        open={showStopConfirm}
        title="サーバーを停止しますか？"
        message={`${server.name} を停止します。接続中のプレイヤーは切断されます。`}
        confirmLabel="停止する"
        variant="danger"
        loading={actionLoading === 'stop'}
        onConfirm={handleStop}
        onCancel={() => setShowStopConfirm(false)}
      />

      <ConfirmDialog
        open={showDeleteConfirm}
        title="サーバーを削除しますか？"
        message={`${server.name} を削除します。この操作は取り消せません。ワールドデータは保持されますが、設定は削除されます。`}
        confirmLabel="削除する"
        variant="danger"
        loading={actionLoading === 'delete'}
        onConfirm={handleDelete}
        onCancel={() => setShowDeleteConfirm(false)}
      />
    </div>
  );
}
