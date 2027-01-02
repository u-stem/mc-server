import { STATUS_RUNNING, STATUS_STOPPED } from '@/lib/messages';

interface StatusBadgeProps {
  running: boolean;
  className?: string;
}

export function StatusBadge({ running, className = '' }: StatusBadgeProps) {
  const statusText = running ? STATUS_RUNNING : STATUS_STOPPED;

  return (
    <output
      aria-live="polite"
      aria-label={`サーバーステータス: ${statusText}`}
      className={`inline-flex shrink-0 items-center gap-2 rounded-md border px-2.5 py-1 text-sm font-semibold whitespace-nowrap ${
        running
          ? 'border-accent/40 bg-accent/15 text-accent'
          : 'border-line-strong bg-raised text-fg-soft'
      } ${className}`}
    >
      <span
        aria-hidden="true"
        className={`h-2 w-2 ${running ? 'rounded-full bg-accent' : 'rounded-[1px] bg-fg-muted'}`}
      />
      {statusText}
    </output>
  );
}
