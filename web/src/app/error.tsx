'use client';

import { useEffect } from 'react';
import { Button } from '@/components/Button';
import { AlertTriangle } from '@/components/Icons';
import { StatePanel } from '@/components/StatePanel';
import {
  LABEL_BACK_TO_DASHBOARD,
  LABEL_RETRY,
  MSG_ERROR_OCCURRED,
  MSG_ERROR_UNEXPECTED,
} from '@/lib/messages';

interface ErrorPageProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorPage({ error, reset }: ErrorPageProps) {
  useEffect(() => {
    console.error('Application error:', error);
  }, [error]);

  return (
    <StatePanel
      tone="danger"
      icon={<AlertTriangle className="h-6 w-6" />}
      title={MSG_ERROR_OCCURRED}
      description={
        <>
          <p>{MSG_ERROR_UNEXPECTED}</p>
          {error.digest && <p className="mt-2 font-mono text-xs">エラーID: {error.digest}</p>}
        </>
      }
      actions={
        <>
          <Button onClick={reset}>{LABEL_RETRY}</Button>
          <Button
            variant="ghost"
            onClick={() => {
              window.location.href = '/';
            }}
          >
            {LABEL_BACK_TO_DASHBOARD}
          </Button>
        </>
      }
    />
  );
}
