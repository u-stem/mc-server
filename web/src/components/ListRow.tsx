import type { ReactNode } from 'react';

interface ListRowProps {
  icon: ReactNode;
  title: string;
  meta?: ReactNode;
  actions?: ReactNode;
  /** 無効になっている項目を、控えめに表示する */
  muted?: boolean;
}

/** 一覧の1行（バックアップ、Mod、プラグイン、プレイヤー） */
export function ListRow({ icon, title, meta, actions, muted = false }: ListRowProps) {
  return (
    <li className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 rounded-md border border-line bg-raised p-3">
      <div className="flex min-w-0 flex-1 basis-48 items-center gap-3">
        <span
          aria-hidden="true"
          className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-md bg-inset [&>svg]:h-4 [&>svg]:w-4 ${
            muted ? 'text-fg-muted' : 'text-accent'
          }`}
        >
          {icon}
        </span>
        <div className="min-w-0">
          <p className={`text-sm font-medium wrap-anywhere ${muted ? 'text-fg-muted' : ''}`}>
            {title}
          </p>
          {meta && <p className="mt-0.5 text-xs text-fg-muted">{meta}</p>}
        </div>
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </li>
  );
}
