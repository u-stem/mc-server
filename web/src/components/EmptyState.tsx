interface EmptyStateProps {
  message: string;
  className?: string;
}

export function EmptyState({ message, className = '' }: EmptyStateProps) {
  return (
    <p
      className={`rounded-md border border-dashed border-line px-4 py-8 text-center text-sm text-fg-muted ${className}`}
    >
      {message}
    </p>
  );
}
