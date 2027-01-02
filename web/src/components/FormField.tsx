import type { ReactNode } from 'react';

/** Input と Select で共通の、入力欄の見た目 */
export const CONTROL_CLASS =
  'min-h-10 w-full rounded-md border bg-inset px-3 py-2 text-sm text-fg placeholder-fg-muted transition-colors enabled:hover:border-fg-muted disabled:cursor-not-allowed disabled:opacity-50';

interface FieldIds {
  errorId: string;
  helperId: string;
}

export function getFieldIds(controlId: string): FieldIds {
  return { errorId: `${controlId}-error`, helperId: `${controlId}-helper` };
}

interface FormFieldProps {
  controlId: string;
  label?: string;
  error?: string;
  helperText?: string;
  required?: boolean;
  children: ReactNode;
}

/** ラベル、入力欄、補足、エラーの並び */
export function FormField({
  controlId,
  label,
  error,
  helperText,
  required,
  children,
}: FormFieldProps) {
  const { errorId, helperId } = getFieldIds(controlId);

  return (
    <div className="w-full min-w-0 space-y-1.5">
      {label && (
        <label htmlFor={controlId} className="block text-sm font-medium text-fg-soft">
          {label}
          {required && <span className="ml-1 text-danger">*</span>}
        </label>
      )}
      {children}
      {helperText && !error && (
        <p id={helperId} className="text-xs text-fg-muted">
          {helperText}
        </p>
      )}
      {error && (
        <p id={errorId} className="text-sm text-danger" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
