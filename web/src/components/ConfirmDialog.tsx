'use client';

import { useEffect, useId, useRef } from 'react';
import { LABEL_CANCEL, LABEL_CONFIRM } from '@/lib/messages';
import { Button } from './Button';
import { AlertCircle, AlertTriangle, HelpCircle } from './Icons';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: 'danger' | 'warning' | 'default';
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = LABEL_CONFIRM,
  cancelLabel = LABEL_CANCEL,
  variant = 'default',
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const previousActiveElement = useRef<HTMLElement | null>(null);
  const titleId = useId();
  const descId = useId();

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open) {
      previousActiveElement.current = document.activeElement as HTMLElement;
      dialog.showModal();
    } else {
      dialog.close();
      previousActiveElement.current?.focus();
    }
  }, [open]);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog || !open) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !loading) {
        onCancel();
        return;
      }

      // フォーカストラップ
      if (e.key === 'Tab') {
        const focusableElements = dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        const firstElement = focusableElements[0];
        const lastElement = focusableElements[focusableElements.length - 1];

        if (e.shiftKey) {
          if (document.activeElement === firstElement) {
            e.preventDefault();
            lastElement?.focus();
          }
        } else {
          if (document.activeElement === lastElement) {
            e.preventDefault();
            firstElement?.focus();
          }
        }
      }
    };

    dialog.addEventListener('keydown', handleKeyDown);
    return () => dialog.removeEventListener('keydown', handleKeyDown);
  }, [open, loading, onCancel]);

  const iconColors = {
    danger: 'border-danger/30 bg-danger/10 text-danger',
    warning: 'border-warning/30 bg-warning/10 text-warning',
    default: 'border-info/30 bg-info/10 text-info',
  };

  const confirmVariants = {
    danger: 'danger-solid' as const,
    warning: 'primary' as const,
    default: 'primary' as const,
  };

  return (
    <dialog
      ref={dialogRef}
      className="m-auto w-[440px] max-w-[calc(100vw-2rem)] bg-transparent p-0 text-fg backdrop:bg-black/70"
      aria-labelledby={titleId}
      aria-describedby={descId}
      aria-modal="true"
      onClick={(e) => {
        if (e.target === dialogRef.current && !loading) {
          onCancel();
        }
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !loading) {
          onCancel();
        }
      }}
    >
      <div className="rounded-lg border border-line-strong bg-surface p-5 sm:p-6" role="document">
        <div className="flex items-start gap-4">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-md border ${iconColors[variant]}`}
            aria-hidden="true"
          >
            {variant === 'danger' ? (
              <AlertTriangle className="w-5 h-5" />
            ) : variant === 'warning' ? (
              <AlertCircle className="w-5 h-5" />
            ) : (
              <HelpCircle className="w-5 h-5" />
            )}
          </div>
          <div className="min-w-0 flex-1">
            <h3 id={titleId} className="mb-2 text-lg leading-snug font-semibold wrap-anywhere">
              {title}
            </h3>
            <p
              id={descId}
              className="text-sm leading-relaxed whitespace-pre-line text-fg-soft wrap-anywhere"
            >
              {message}
            </p>
          </div>
        </div>
        <div className="mt-6 flex flex-wrap justify-end gap-2">
          <Button variant="ghost" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={confirmVariants[variant]}
            onClick={onConfirm}
            loading={loading}
            autoFocus
          >
            {confirmLabel}
          </Button>
        </div>
      </div>
    </dialog>
  );
}
