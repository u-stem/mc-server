import { expect, type Page, test } from '@playwright/test';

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
  });
}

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
