import type { ReactNode } from 'react';

type TagTone = 'neutral' | 'accent' | 'warning';

const toneStyles: Record<TagTone, string> = {
  neutral: 'border-line-strong text-fg-soft',
  accent: 'border-accent/40 text-accent',
  warning: 'border-warning/40 text-warning',
};

interface TagProps {
  tone?: TagTone;
  children: ReactNode;
}

/** 分類や補足を示す小さな札 */
export function Tag({ tone = 'neutral', children }: TagProps) {
  return (
    <span
      className={`inline-block shrink-0 rounded-sm border px-1.5 py-0.5 text-xs font-medium whitespace-nowrap ${toneStyles[tone]}`}
    >
      {children}
    </span>
  );
}
