'use client';

import { useCallback, useState } from 'react';
import { UI_COPY_FEEDBACK_MS } from '@/lib/constants';
import { Check, Copy } from './Icons';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export function CopyButton({ text, className = '' }: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), UI_COPY_FEEDBACK_MS);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [text]);

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`rounded-sm p-1.5 text-fg-muted transition-colors hover:bg-raised hover:text-fg ${className}`}
      title={copied ? 'コピーしました' : 'コピー'}
      aria-label={copied ? 'コピーしました' : 'クリップボードにコピー'}
    >
      {copied ? (
        <Check aria-hidden="true" className="h-4 w-4 text-accent" />
      ) : (
        <Copy aria-hidden="true" className="h-4 w-4" />
      )}
    </button>
  );
}
