'use client';

import { useEffect } from 'react';
import { Button } from '@/components/Button';
import { AlertTriangle } from '@/components/Icons';
import { StatePanel } from '@/components/StatePanel';
import { LABEL_RETRY } from '@/lib/messages';
import { fontVariables } from './fonts';
import './globals.css';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    console.error('Global error:', error);
  }, [error]);

  return (
    <html lang="ja" className="dark">
      <body
        className={`${fontVariables} min-h-screen bg-canvas px-4 py-10 font-sans text-fg antialiased`}
      >
        <main className="mx-auto max-w-2xl">
          <StatePanel
            tone="danger"
            icon={<AlertTriangle className="h-6 w-6" />}
            title="アプリケーションエラー"
            description="予期しないエラーが発生しました。ページを再読み込みしてください。"
            actions={<Button onClick={reset}>{LABEL_RETRY}</Button>}
          />
        </main>
      </body>
    </html>
  );
}
