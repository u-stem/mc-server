'use client';

import { useCallback, useState } from 'react';
import { UI_COPY_FEEDBACK_MS } from '@/lib/constants';
import { CopyButton } from './CopyButton';
import { Check } from './Icons';

interface CodeBlockProps {
  children: string;
  copyable?: boolean;
  className?: string;
}

export function CodeBlock({ children, copyable = true, className = '' }: CodeBlockProps) {
  return (
    <div
      className={`flex items-start gap-2 rounded-md border border-line bg-inset py-1.5 pr-1.5 pl-3 ${className}`}
    >
      <code className="min-w-0 flex-1 py-1 font-mono text-sm whitespace-pre-wrap text-fg wrap-anywhere">
        {children}
      </code>
      {copyable && <CopyButton text={children} className="shrink-0" />}
    </div>
  );
}

interface InlineCodeProps {
  children: string;
  copyable?: boolean;
  className?: string;
}

export function InlineCode({ children, copyable = true, className = '' }: InlineCodeProps) {
  const [copied, setCopied] = useState(false);

  const handleCopy = useCallback(async () => {
    if (!copyable) return;
    try {
      await navigator.clipboard.writeText(children);
      setCopied(true);
      setTimeout(() => setCopied(false), UI_COPY_FEEDBACK_MS);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  }, [children, copyable]);

  if (!copyable) {
    return (
      <code
        className={`rounded-sm border border-line bg-inset px-1.5 py-0.5 font-mono text-sm text-fg-soft ${className}`}
      >
        {children}
      </code>
    );
  }

  return (
    <button
      type="button"
      onClick={handleCopy}
      className={`inline-flex max-w-full items-center gap-1 rounded-sm border border-line bg-inset px-1.5 py-0.5 text-left font-mono text-sm text-fg-soft transition-colors hover:border-line-strong hover:text-fg ${className}`}
      title={copied ? 'コピーしました' : 'クリックでコピー'}
    >
      <span className="min-w-0 wrap-anywhere">{children}</span>
      {copied && <Check aria-hidden="true" className="h-3 w-3 shrink-0 text-accent" />}
    </button>
  );
}
