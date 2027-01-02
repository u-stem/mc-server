import type { Metadata } from 'next';
import { GeneralHelpPage } from '@/components/GeneralHelpPage';
import { PageHeader } from '@/components/PageHeader';

export const metadata: Metadata = {
  title: 'ヘルプ - Minecraft Server Manager',
  description: 'Minecraft サーバーの設定リファレンスとコマンド一覧',
};

export default function HelpPage() {
  return (
    <div className="mx-auto max-w-4xl">
      <PageHeader title="ヘルプ" backHref="/" />
      <GeneralHelpPage />
    </div>
  );
}
