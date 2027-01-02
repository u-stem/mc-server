import type { ReactNode } from 'react';

export function DetailList({ children }: { children: ReactNode }) {
  return <dl className="text-sm">{children}</dl>;
}

interface DetailRowProps {
  label: string;
  children: ReactNode;
  /** 値を項目名の下の段に置く（コピー用の枠など、幅を取るもの） */
  stacked?: boolean;
}

export function DetailRow({ label, children, stacked = false }: DetailRowProps) {
  return (
    <div
      className={`border-b border-line py-3 first:pt-0 last:border-0 last:pb-0 ${
        stacked ? '' : 'flex items-baseline justify-between gap-6'
      }`}
    >
      <dt className="shrink-0 text-fg-muted">{label}</dt>
      <dd className={`min-w-0 wrap-anywhere ${stacked ? 'mt-2' : 'text-right font-medium'}`}>
        {children}
      </dd>
    </div>
  );
}
