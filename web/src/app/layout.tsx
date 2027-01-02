import type { Metadata } from 'next';
import { Inter, JetBrains_Mono } from 'next/font/google';
import { Box } from '@/components/Icons';
import { Providers } from '@/components/Providers';
import './globals.css';

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  display: 'swap',
});

const jetbrainsMono = JetBrains_Mono({
  variable: '--font-jetbrains-mono',
  subsets: ['latin'],
  display: 'swap',
});

export const metadata: Metadata = {
  title: 'Minecraft サーバー管理',
  description: 'Minecraftサーバーを簡単に管理',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="dark">
      <body
        className={`${inter.variable} ${jetbrainsMono.variable} min-h-screen bg-canvas font-sans text-fg antialiased`}
      >
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[100] focus:px-4 focus:py-2 focus:rounded-md focus:bg-accent focus:font-semibold focus:text-on-accent"
        >
          メインコンテンツへスキップ
        </a>
        <header className="sticky top-0 z-50 border-b border-line bg-surface">
          <div className="mx-auto flex h-14 max-w-7xl items-center gap-2.5 px-4 sm:px-6">
            <Box aria-hidden="true" className="h-5 w-5 text-accent" />
            <h1 className="text-base font-semibold">Minecraft サーバー管理</h1>
          </div>
        </header>
        <Providers>
          <main id="main-content" className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
            {children}
          </main>
        </Providers>
      </body>
    </html>
  );
}
