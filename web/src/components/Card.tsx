import type { HTMLAttributes, ReactNode } from 'react';

interface CardProps extends HTMLAttributes<HTMLElement> {
  children: ReactNode;
  className?: string;
  as?: 'div' | 'section' | 'article';
}

interface CardHeaderProps {
  title: ReactNode;
  description?: ReactNode;
  /** 右側に置くボタンなど */
  actions?: ReactNode;
}

interface CardContentProps {
  children: ReactNode;
  className?: string;
}

export function Card({ children, className = '', as: Component = 'section', ...props }: CardProps) {
  return (
    <Component className={`rounded-lg border border-line bg-surface ${className}`} {...props}>
      {children}
    </Component>
  );
}

export function CardHeader({ title, description, actions }: CardHeaderProps) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-4 gap-y-3 border-b border-line px-4 py-4 sm:px-5">
      <div className="min-w-0 flex-1 basis-52">
        <h3 className="font-semibold">{title}</h3>
        {description && <p className="mt-0.5 text-sm text-fg-muted">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function CardContent({ children, className = '' }: CardContentProps) {
  return <div className={`p-4 sm:p-5 ${className}`}>{children}</div>;
}
