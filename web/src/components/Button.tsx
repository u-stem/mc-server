'use client';

import { type ButtonHTMLAttributes, forwardRef } from 'react';
import { Loader2 } from './Icons';

/**
 * primary: 画面の主な操作 / secondary: それ以外の操作 / ghost: 取り消しや補助の操作
 * danger: 停止や削除など、危険な操作の入口 / danger-solid: 確認ダイアログでの、危険な操作の実行
 */
type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger' | 'danger-solid';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  loading?: boolean;
}

const variantStyles: Record<ButtonVariant, string> = {
  primary:
    'border-transparent bg-accent text-on-accent font-semibold enabled:hover:bg-accent-hover',
  secondary: 'border-line-strong bg-raised text-fg enabled:hover:border-fg-muted',
  ghost: 'border-transparent text-fg-soft enabled:hover:bg-raised enabled:hover:text-fg',
  danger:
    'border-danger/50 bg-danger/10 text-danger enabled:hover:border-danger enabled:hover:bg-danger/20',
  'danger-solid':
    'border-transparent bg-danger-solid text-white font-semibold enabled:hover:bg-danger-solid-hover',
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', loading = false, disabled, className = '', children, ...props }, ref) => {
    const isDisabled = disabled || loading;

    return (
      <button
        ref={ref}
        disabled={isDisabled}
        aria-disabled={isDisabled || undefined}
        aria-busy={loading || undefined}
        className={`inline-flex min-h-10 items-center justify-center gap-2 rounded-md border px-4 py-2 text-sm font-medium whitespace-nowrap transition-colors disabled:cursor-not-allowed disabled:opacity-50 ${variantStyles[variant]} ${className}`}
        {...props}
      >
        {loading && <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />}
        {children}
      </button>
    );
  }
);

Button.displayName = 'Button';
