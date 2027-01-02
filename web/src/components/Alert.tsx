'use client';

import { AlertTriangle, Check, Info, XCircle } from './Icons';

export type AlertVariant = 'info' | 'warning' | 'error' | 'success';

interface AlertProps {
  variant: AlertVariant;
  children: React.ReactNode;
  className?: string;
  role?: 'alert';
}

const variantStyles: Record<AlertVariant, { box: string; icon: string }> = {
  info: { box: 'border-info/30 bg-info/10', icon: 'text-info' },
  warning: { box: 'border-warning/30 bg-warning/10', icon: 'text-warning' },
  error: { box: 'border-danger/30 bg-danger/10', icon: 'text-danger' },
  success: { box: 'border-accent/30 bg-accent/10', icon: 'text-accent' },
};

const variantIcons: Record<AlertVariant, typeof Info> = {
  info: Info,
  warning: AlertTriangle,
  error: XCircle,
  success: Check,
};

export function Alert({ variant, children, className = '', role }: AlertProps) {
  const Icon = variantIcons[variant];

  return (
    <div
      role={role}
      className={`mb-4 flex items-start gap-2.5 rounded-md border px-3.5 py-3 text-sm ${variantStyles[variant].box} ${className}`}
    >
      <Icon className={`mt-0.5 h-4 w-4 shrink-0 ${variantStyles[variant].icon}`} />
      <div className="min-w-0 wrap-anywhere">{children}</div>
    </div>
  );
}
