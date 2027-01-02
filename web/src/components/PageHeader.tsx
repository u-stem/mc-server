import Link from 'next/link';
import type { ReactNode } from 'react';
import { LABEL_BACK } from '@/lib/messages';

interface PageHeaderProps {
  title: string;
  /** 戻る先。指定すると「戻る」リンクを出す */
  backHref?: string;
  /** 戻るリンクの横に出す、画面の名前 */
  section?: string;
  /** タイトルの横に出す状態の表示 */
  status?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
}

export function PageHeader({
  title,
  backHref,
  section,
  status,
  description,
  actions,
}: PageHeaderProps) {
  return (
    <div className="mb-6">
      {backHref && (
        <div className="mb-3 flex items-center gap-2 text-sm text-fg-muted">
          <Link href={backHref} className="rounded-sm hover:text-fg hover:underline">
            {LABEL_BACK}
          </Link>
          {section && (
            <>
              <span aria-hidden="true">/</span>
              <span>{section}</span>
            </>
          )}
        </div>
      )}
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4">
        <div className="min-w-0 flex-1 basis-60">
          <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
            <h2 className="min-w-0 text-2xl font-semibold leading-snug wrap-anywhere">{title}</h2>
            {status}
          </div>
          {description && <div className="mt-1 text-sm text-fg-muted">{description}</div>}
        </div>
        {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
      </div>
    </div>
  );
}
