type SpinnerSize = 'sm' | 'md';

interface SpinnerProps {
  size?: SpinnerSize;
  className?: string;
}

const sizeStyles: Record<SpinnerSize, string> = {
  sm: 'h-5 w-5',
  md: 'h-8 w-8',
};

export function Spinner({ size = 'md', className = '' }: SpinnerProps) {
  return (
    <span
      aria-hidden="true"
      className={`block animate-spin rounded-full border-2 border-line-strong border-t-accent ${sizeStyles[size]} ${className}`}
    />
  );
}
