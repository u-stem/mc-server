import type { LabelHTMLAttributes, ReactNode } from 'react';

interface DropZoneProps extends LabelHTMLAttributes<HTMLLabelElement> {
  htmlFor: string;
  /** ファイルを上に重ねている間 */
  active: boolean;
  disabled?: boolean;
  children: ReactNode;
}

export function DropZone({ htmlFor, active, disabled = false, children, ...props }: DropZoneProps) {
  const stateStyle = disabled
    ? 'cursor-not-allowed border-line'
    : active
      ? 'cursor-pointer border-accent bg-accent/10'
      : 'cursor-pointer border-line-strong bg-inset hover:border-fg-muted';

  return (
    <label
      htmlFor={htmlFor}
      className={`mb-4 block rounded-md border border-dashed px-4 py-7 text-center text-sm text-fg-muted transition-colors ${stateStyle}`}
      {...props}
    >
      {children}
    </label>
  );
}
