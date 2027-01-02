import { expect, type Locator, type Page, test } from '@playwright/test';
import { DEFAULT_AUTOMATION_CONFIG, DEFAULT_HEALTH_STATE } from '../src/types/automation';

const SERVER_ID = '00000001-0000-4000-8000-000000000000';
// 区切りのない50文字（サーバー名の上限）
const LONG_NAME = 'SuperLongServerNameWithoutAnySpaces_0123456789_ABC';

const baseServer = {
  id: SERVER_ID,
  name: LONG_NAME,
  port: 25565,
  rconPort: 25575,
  rconPassword: '',
  version: '1.21.1',
  type: 'PAPER',
  memory: '4G',
  maxPlayers: 10,
  createdAt: '2026-01-01T00:00:00Z',
  updatedAt: '2026-01-01T00:00:00Z',
  presetId: 'balanced',
};

// 区切りのない長いファイル名と、長いログの1行
const LONG_FILE = `${'very_long_file_name_'.repeat(8)}1.21.1`;
const LONG_LOG = `[12:00:00] [Server thread/INFO]: ${'x'.repeat(600)}`;

const noPlayers = { online: 0, max: 0, list: [] };

// 起動しているが、稼働時間、CPU、メモリ、TPS が取れていない状態
const runningWithoutStats = { ...baseServer, status: { running: true, players: noPlayers } };
const stopped = { ...baseServer, status: { running: false, players: noPlayers } };

type MockServer = typeof runningWithoutStats;

async function mockServers(page: Page, servers: MockServer[]) {
  await page.route(/\/api\/servers$/, (route) =>
    route.fulfill({ json: { success: true, data: servers } })
  );
  for (const server of servers) {
    await page.route(new RegExp(`/api/servers/${server.id}$`), (route) =>
      route.fulfill({ json: { success: true, data: server } })
    );
  }
}

/** 一覧と同じ行にある、文字と操作のボタンが重ならず、行からはみ出さないことを確かめる */
async function expectRowTextClear(row: Locator) {
  const problems = await row.evaluate((li) => {
    const range = document.createRange();
    range.selectNodeContents(li.querySelector('p') as HTMLElement);
    const box = li.getBoundingClientRect();
    const buttons = [...li.querySelectorAll('button')].map((b) => b.getBoundingClientRect());
    return [...range.getClientRects()].flatMap((text) => [
      ...(text.left < box.left || text.right > box.right ? ['行からはみ出している'] : []),
      ...buttons
        .filter(
          (b) =>
            text.left < b.right &&
            b.left < text.right &&
            text.top < b.bottom &&
            b.top < text.bottom
        )
        .map(() => 'ボタンに重なっている'),
    ]);
  });
  expect(problems).toEqual([]);
}

async function expectNoHorizontalOverflow(page: Page) {
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth
  );
  expect(overflow).toBeLessThanOrEqual(0);
}

test('サーバーが0件のとき、案内と新規作成が表示される', async ({ page }) => {
  await mockServers(page, []);
  await page.goto('/');
  await expect(page.getByText('サーバーがまだ登録されていません')).toBeVisible();
  await page.getByRole('button', { name: '新規作成' }).click();
  await expect(page).toHaveURL(/\/servers\/new/);
});

for (const width of [375, 1280]) {
  test.describe(`幅 ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } });

    test('長い名前のサーバーがあっても、一覧が横にはみ出さない', async ({ page }) => {
      await mockServers(page, [runningWithoutStats]);
      await page.goto('/');
      await expect(page.getByRole('heading', { name: LONG_NAME })).toBeVisible();
      await expectNoHorizontalOverflow(page);
    });

    test('どのタブでも、サーバー名と稼働状態が表示され、横にはみ出さない', async ({ page }) => {
      await mockServers(page, [runningWithoutStats]);
      await page.goto(`/servers/${SERVER_ID}`);

      const tabs = page.getByRole('tab');
      await expect(tabs).toHaveCount(11);
      for (const tab of await tabs.all()) {
        await tab.click();
        await expect(tab).toHaveAttribute('aria-selected', 'true');
        await expect(page.getByRole('heading', { level: 2, name: LONG_NAME })).toBeInViewport();
        await expect(page.getByLabel('サーバーステータス: 稼働中')).toBeInViewport();
        await expectNoHorizontalOverflow(page);
      }
    });

    test('長いファイル名が、一覧の操作に重ならない', async ({ page }) => {
      // Mod とプラグインの両方を使える種類
      await mockServers(page, [{ ...runningWithoutStats, type: 'MOHIST' }]);
      const file = { size: 1024, enabled: true, modifiedAt: '2026-01-01T00:00:00Z' };
      for (const [path, filename] of [
        ['plugins', `plugin_${LONG_FILE}.jar`],
        ['mods', `mod_${LONG_FILE}.jar`],
      ]) {
        await page.route(`**/api/servers/${SERVER_ID}/${path}`, (route) =>
          route.fulfill({ json: { success: true, data: [{ ...file, filename }] } })
        );
      }
      await page.route(`**/api/servers/${SERVER_ID}/backups`, (route) =>
        route.fulfill({
          json: {
            success: true,
            data: [
              {
                id: 'backup',
                filename: `backup_${LONG_FILE}.tar.gz`,
                size: 1024,
                createdAt: '2026-01-01T00:00:00Z',
              },
            ],
          },
        })
      );
      await page.goto(`/servers/${SERVER_ID}`);

      await page.getByRole('tab', { name: 'Mod / プラグイン' }).click();
      for (const prefix of ['plugin_', 'mod_']) {
        const row = page.getByRole('listitem').filter({ hasText: `${prefix}${LONG_FILE}` });
        await expect(row.getByRole('button', { name: '削除' })).toBeVisible();
        await expectRowTextClear(row);
      }
      await expectNoHorizontalOverflow(page);

      await page.getByRole('tab', { name: 'バックアップ' }).click();
      const backup = page.getByRole('listitem').filter({ hasText: `backup_${LONG_FILE}` });
      await expect(backup).toBeVisible();
      await expectRowTextClear(backup);
      await expectNoHorizontalOverflow(page);
    });

    test('縦に並ぶカードの間隔が、どのタブでも同じ', async ({ page }) => {
      await mockServers(page, [{ ...runningWithoutStats, type: 'MOHIST' }]);
      await page.goto(`/servers/${SERVER_ID}`);
      for (const [name, count] of [
        ['Mod / プラグイン', 3],
        ['バックアップ', 2],
        ['オートメーション', 3],
      ] as const) {
        await page.getByRole('tab', { name }).click();
        const cards = page.getByRole('tabpanel').locator('section');
        await expect(cards).toHaveCount(count);
        const gaps = () =>
          cards.evaluateAll((els) => {
            const boxes = els.map((el) => el.getBoundingClientRect());
            return boxes.slice(1).map((box, i) => Math.round(box.top - boxes[i].bottom));
          });
        await expect.poll(gaps, name).toEqual(Array(count - 1).fill(16));
      }
    });

    test('長いログの行が、ログの枠の中で折り返される', async ({ page }) => {
      await mockServers(page, [runningWithoutStats]);
      await page.route(`**/api/servers/${SERVER_ID}/logs*`, (route) =>
        route.fulfill({ json: { success: true, data: { logs: LONG_LOG } } })
      );
      await page.goto(`/servers/${SERVER_ID}`);
      await page.getByRole('tab', { name: 'コンソール' }).click();

      const line = page.getByText('x'.repeat(600));
      await expect(line).toBeVisible();
      const overflow = await line.evaluate((el) => {
        const box = el.closest('.overflow-auto') as HTMLElement;
        return box.scrollWidth - box.clientWidth;
      });
      expect(overflow).toBeLessThanOrEqual(0);
      await expectNoHorizontalOverflow(page);
    });
  });
}

test('アプリ全体のエラー画面でも、ほかの画面と同じ書体が使われる', async ({ page }) => {
  await mockServers(page, [runningWithoutStats]);
  // 通知に描けない値を渡し、ルートのレイアウトごと失敗させる
  await page.route(`**/api/servers/${SERVER_ID}/command`, (route) =>
    route.fulfill({ json: { success: false, error: { unexpected: true } } })
  );
  await page.goto(`/servers/${SERVER_ID}`);
  const bodyFont = () => page.evaluate(() => getComputedStyle(document.body).fontFamily);
  const expected = await bodyFont();

  await page.getByRole('tab', { name: 'プレイヤー' }).click();
  await page.getByPlaceholder('プレイヤー名').last().fill('Steve');
  await page.getByRole('button', { name: 'OP付与' }).click();
  await expect(page.getByRole('heading', { name: 'アプリケーションエラー' })).toBeVisible();
  expect(await bodyFont()).toBe(expected);
});

for (const type of ['PAPER', 'BEDROCK']) {
  test(`ヘルプの手順で、文とコードの枠の間が空いている（${type}）`, async ({ page }) => {
    await mockServers(page, [{ ...runningWithoutStats, type }]);
    await page.goto(`/servers/${SERVER_ID}`);
    await page.getByRole('tab', { name: 'ヘルプ' }).click();
    const closed = page.getByRole('tabpanel').getByRole('button', { expanded: false });
    for (const button of await closed.all()) {
      await button.click();
    }
    const gaps = await page.locator('ol > li').evaluateAll((steps) =>
      steps.flatMap((step) => {
        const code = step.querySelector('code')?.parentElement;
        if (!code?.previousSibling) return [];
        const range = document.createRange();
        range.selectNode(code.previousSibling);
        return [code.getBoundingClientRect().top - range.getBoundingClientRect().bottom];
      })
    );
    expect(gaps).toHaveLength(type === 'PAPER' ? 3 : 4);
    for (const gap of gaps) expect(gap).toBeGreaterThanOrEqual(8);
  });
}

// 編集画面は状態を取り直さないので、古くなる稼働状態を出さない
test('サーバー編集に、稼働状態が表示されない', async ({ page }) => {
  await mockServers(page, [runningWithoutStats]);
  await page.goto(`/servers/${SERVER_ID}/edit`);
  await expect(page.getByRole('heading', { name: 'サーバー編集' })).toBeVisible();
  await expect(page.getByLabel(/サーバーステータス/)).toHaveCount(0);
});

test('計測値が取れていない欄に、値がないことが表示される', async ({ page }) => {
  await mockServers(page, [runningWithoutStats]);
  await page.goto(`/servers/${SERVER_ID}`);
  for (const label of ['稼働時間', 'CPU', 'メモリ', /^TPS/]) {
    const cell = page.locator('dl > div').filter({
      has: page.locator('dt').filter({ hasText: label instanceof RegExp ? label : new RegExp(`^${label}$`) }),
    });
    await expect(cell.locator('dd')).toContainText('値なし');
  }
});

for (const { title, type, tps, memory, expected } of [
  { title: '両方あるとき', type: 'PAPER', tps: 19.94, memory: 55.5, expected: ['TPS: 19.9', 'メモリ: 55.5%'] },
  { title: 'メモリだけのとき', type: 'PAPER', tps: null, memory: 55.5, expected: ['TPS: —値なし', 'メモリ: 55.5%'] },
  { title: 'TPS だけのとき', type: 'PAPER', tps: 19.94, memory: null, expected: ['TPS: 19.9', 'メモリ: —値なし'] },
  { title: 'どちらもないとき', type: 'PAPER', tps: null, memory: null, expected: ['TPS: —値なし', 'メモリ: —値なし'] },
  { title: 'TPS に対応しない種類のとき', type: 'FABRIC', tps: null, memory: 55.5, expected: ['メモリ: 55.5%'] },
]) {
  test(`ヘルスチェックの TPS とメモリが、別々に表示される（${title}）`, async ({ page }) => {
    await mockServers(page, [{ ...runningWithoutStats, type }]);
    const healthCheck = { ...DEFAULT_AUTOMATION_CONFIG.healthCheck, enabled: true };
    await page.route(`**/api/servers/${SERVER_ID}/automation`, (route) =>
      route.fulfill({ json: { success: true, data: { ...DEFAULT_AUTOMATION_CONFIG, healthCheck } } })
    );
    const state = {
      ...DEFAULT_HEALTH_STATE,
      lastCheckTime: '2026-01-01T00:00:00Z',
      currentStatus: 'healthy',
      lastTps: tps,
      lastMemoryPercent: memory,
    };
    await page.route(`**/api/servers/${SERVER_ID}/automation/health`, (route) =>
      route.fulfill({ json: { success: true, data: { enabled: true, state, config: healthCheck } } })
    );
    await page.goto(`/servers/${SERVER_ID}`);
    await page.getByRole('tab', { name: 'オートメーション' }).click();
    await expect(page.getByText('最終チェック')).toBeVisible();
    const metrics = page.locator('.grid > div').filter({ hasText: /^(TPS|メモリ): / });
    await expect(metrics).toHaveText(expected);
  });
}

test('画面の中のスクロール枠も、ページと同じ細いスクロールバーになる', async ({ page }) => {
  await mockServers(page, [runningWithoutStats]);
  await page.goto(`/servers/${SERVER_ID}`);
  await page.getByRole('tab', { name: 'コンソール' }).click();
  const frames = page.locator('html, [role="tablist"], [role="tabpanel"] .overflow-auto:visible');
  await expect(frames).toHaveCount(4);
  const styles = await frames.evaluateAll((els) =>
    els.map((el) => {
      const { scrollbarWidth, scrollbarColor } = getComputedStyle(el);
      return { scrollbarWidth, scrollbarColor };
    })
  );
  expect(styles[0].scrollbarWidth).toBe('thin');
  for (const style of styles) expect(style).toEqual(styles[0]);
});

test('タブを矢印、Home、End で移動できる', async ({ page }) => {
  await mockServers(page, [stopped]);
  await page.goto(`/servers/${SERVER_ID}`);
  const tab = (name: string) => page.getByRole('tab', { name, exact: true });

  await tab('概要').focus();
  await page.keyboard.press('ArrowRight');
  await expect(tab('コンソール')).toBeFocused();
  await page.keyboard.press('End');
  await expect(tab('ヘルプ')).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(tab('概要')).toBeFocused();
  await page.keyboard.press('ArrowLeft');
  await expect(tab('ヘルプ')).toBeFocused();
  await page.keyboard.press('Home');
  await expect(tab('概要')).toBeFocused();
  await expect(tab('概要')).toHaveAttribute('aria-selected', 'true');
});

test('停止の前に確認が出て、Esc で閉じるとフォーカスが戻る', async ({ page }) => {
  let stopRequested = false;
  await mockServers(page, [runningWithoutStats]);
  await page.route('**/stop', (route) => {
    stopRequested = true;
    return route.fulfill({ json: { success: true } });
  });
  await page.goto(`/servers/${SERVER_ID}`);

  const stopButton = page.getByRole('button', { name: '停止', exact: true });
  await stopButton.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(stopButton).toBeFocused();
  expect(stopRequested).toBe(false);
});
