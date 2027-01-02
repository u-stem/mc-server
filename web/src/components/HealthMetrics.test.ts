import { promises as fs } from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { afterAll, beforeAll, beforeEach, describe, expect, test, vi } from 'vitest';
import type { ServerStatus, ServerType } from '@/types';
import { DEFAULT_AUTOMATION_CONFIG } from '@/types';
import { HealthMetrics } from './HealthMetrics';

const { getServerStatus } = vi.hoisted(() => ({ getServerStatus: vi.fn() }));
vi.mock('@/lib/docker', () => ({ getServerStatus, restartServer: vi.fn() }));

const SERVER_ID = '00000001-0000-4000-8000-000000000000';
const players = { online: 0, max: 0, list: [] };
const tps = { tps1m: 19.94, tps5m: 20, tps15m: 20 };
const memory = { used: '1GiB', total: '4GiB' };
const NONE = '—値なし';

let root: string;

beforeAll(async () => {
  root = await fs.mkdtemp(path.join(os.tmpdir(), 'health-metrics-'));
  vi.stubEnv('PROJECT_ROOT', root);
});

afterAll(async () => {
  vi.unstubAllEnvs();
  await fs.rm(root, { recursive: true, force: true });
});

beforeEach(async () => {
  await fs.rm(path.join(root, 'servers'), { recursive: true, force: true });
});

async function setup(type: ServerType) {
  const serverDir = path.join(root, 'servers', SERVER_ID);
  await fs.mkdir(serverDir, { recursive: true });
  await fs.writeFile(
    path.join(root, 'servers', 'config.json'),
    JSON.stringify({ servers: [{ id: SERVER_ID, name: 'test', type }] })
  );
  const healthCheck = { ...DEFAULT_AUTOMATION_CONFIG.healthCheck, enabled: true };
  await fs.writeFile(
    path.join(serverDir, 'automation.json'),
    JSON.stringify({ ...DEFAULT_AUTOMATION_CONFIG, healthCheck })
  );
}

/** 本物のヘルスチェックを1回流す。偽物にするのは Docker から取る状態だけ */
async function check(status: Omit<ServerStatus, 'players'>) {
  getServerStatus.mockResolvedValue({ players, ...status });
  const { checkServerHealth } = await import('@/lib/healthMonitor');
  await checkServerHealth(SERVER_ID);
}

/** 本物の API の応答から、画面に出る文字を得る */
async function shown(type: ServerType) {
  const { GET } = await import('@/app/api/servers/[id]/automation/health/route');
  const res = await GET(new Request('http://localhost'), {
    params: Promise.resolve({ id: SERVER_ID }),
  });
  const { data } = await res.json();
  const html = renderToStaticMarkup(
    createElement(HealthMetrics, { state: data.state, serverType: type })
  );
  return { status: data.state.currentStatus, text: html.replace(/<[^>]+>/g, '') };
}

describe('HealthMetrics', () => {
  test.each([
    ['正常', 'healthy', { tps, memory }, `TPS: 19.9メモリ: 25.0%`],
    ['TPS が取れない', 'healthy', { memory }, `TPS: ${NONE}メモリ: 25.0%`],
    ['メモリが取れない', 'healthy', { tps }, `TPS: 19.9メモリ: ${NONE}`],
    ['どちらも取れない', 'healthy', {}, `TPS: ${NONE}メモリ: ${NONE}`],
    [
      '値が0',
      'critical',
      { tps: { ...tps, tps1m: 0 }, memory: { used: '0B', total: '4GiB' } },
      'TPS: 0.0メモリ: 0.0%',
    ],
    [
      'メモリで警告',
      'warning',
      { memory: { used: '92GiB', total: '100GiB' } },
      `TPS: ${NONE}メモリ: 92.0%`,
    ],
    [
      'メモリで危険',
      'critical',
      { memory: { used: '99GiB', total: '100GiB' } },
      `TPS: ${NONE}メモリ: 99.0%`,
    ],
  ])('起動中（%s）', async (_, status, measured, text) => {
    await setup('PAPER');
    await check({ running: true, ...measured });
    expect(await shown('PAPER')).toEqual({ status, text });
  });

  test('TPS に対応しない種類では、メモリだけを出す', async () => {
    await setup('FABRIC');
    await check({ running: true, memory });
    expect(await shown('FABRIC')).toEqual({ status: 'healthy', text: 'メモリ: 25.0%' });
  });

  test('まだ一度も確認していないとき、値がないことを示す', async () => {
    await setup('PAPER');
    expect(await shown('PAPER')).toEqual({
      status: 'unknown',
      text: `TPS: ${NONE}メモリ: ${NONE}`,
    });
  });

  test('停止すると前の値を出さず、起動すると新しい値を出す', async () => {
    await setup('PAPER');
    await check({ running: true, tps, memory });
    await check({ running: false });
    expect(await shown('PAPER')).toEqual({
      status: 'unknown',
      text: `TPS: ${NONE}メモリ: ${NONE}`,
    });
    await check({ running: true, tps, memory });
    expect(await shown('PAPER')).toEqual({ status: 'healthy', text: 'TPS: 19.9メモリ: 25.0%' });
  });
});
