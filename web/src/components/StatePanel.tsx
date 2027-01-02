import type { ReactNode } from 'react';

type StatePanelTone = 'neutral' | 'danger';

interface StatePanelProps {
  title: string;
  description?: ReactNode;
  icon?: ReactNode;
  tone?: StatePanelTone;
  actions?: ReactNode;
  role?: 'alert';
}

const toneStyles: Record<StatePanelTone, string> = {
  neutral: 'border-line bg-raised text-fg-soft',
  danger: 'border-danger/30 bg-danger/10 text-danger',
};

/** エラー、404、0件など、画面の中身の代わりに出す案内 */
export function StatePanel({
  title,
  description,
  icon,
  tone = 'neutral',
  actions,
  role,
}: StatePanelProps) {
  return (
    <div
      role={role}
      className="flex min-h-[360px] flex-col items-center justify-center rounded-lg border border-line bg-surface px-6 py-12 text-center"
    >
      {icon && (
        <div
          className={`mb-5 flex h-14 min-w-14 items-center justify-center rounded-lg border px-3 ${toneStyles[tone]}`}
        >
          {icon}
        </div>
      )}
      <h2 className="text-xl font-semibold">{title}</h2>
      {description && (
        <div className="mt-2 max-w-md text-sm leading-relaxed text-fg-muted wrap-anywhere">
          {description}
        </div>
      )}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-2">{actions}</div>}
    </div>
  );
}
