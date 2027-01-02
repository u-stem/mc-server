import type { ReactNode } from 'react';

interface TextLinkProps {
  href: string;
  children: ReactNode;
}

/** 文中の外部リンク */
export function TextLink({ href, children }: TextLinkProps) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-sm text-accent underline underline-offset-2 hover:text-accent-hover"
    >
      {children} <span aria-hidden="true">↗</span>
    </a>
  );
}
