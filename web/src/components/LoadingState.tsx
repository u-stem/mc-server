import { MSG_LOADING } from '@/lib/messages';
import { Spinner } from './Spinner';

interface LoadingStateProps {
  message?: string;
  /** カードの中で使うときの、高さを抑えた表示 */
  compact?: boolean;
}

export function LoadingState({ message = MSG_LOADING, compact = false }: LoadingStateProps) {
  return (
    <output
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center gap-3 text-sm text-fg-muted ${
        compact ? 'py-8' : 'min-h-[360px]'
      }`}
    >
      <Spinner size={compact ? 'sm' : 'md'} />
      {message}
    </output>
  );
}
