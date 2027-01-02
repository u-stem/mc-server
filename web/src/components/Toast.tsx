'use client';

import { createContext, type ReactNode, useCallback, useContext, useState } from 'react';
import { AlertTriangle, Check, Info, X, XCircle } from './Icons';

type ToastType = 'success' | 'error' | 'warning' | 'info';

interface Toast {
  id: string;
  type: ToastType;
  message: string;
}

interface ToastContextType {
  toasts: Toast[];
  addToast: (type: ToastType, message: string) => void;
  removeToast: (id: string) => void;
}

const ToastContext = createContext<ToastContextType | null>(null);

const MAX_TOASTS = 5;

export function useToast() {
  const context = useContext(ToastContext);
  if (!context) {
    throw new Error('useToast must be used within ToastProvider');
  }
  return context;
}

interface ToastProviderProps {
  children: ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  const [toasts, setToasts] = useState<Toast[]>([]);

  const addToast = useCallback((type: ToastType, message: string) => {
    const id = Math.random().toString(36).substring(2, 9);
    setToasts((prev) => {
      const newToasts = [...prev, { id, type, message }];
      // 上限を超えた場合、古いものから削除
      if (newToasts.length > MAX_TOASTS) {
        return newToasts.slice(-MAX_TOASTS);
      }
      return newToasts;
    });

    // 5秒後に自動削除
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 5000);
  }, []);

  const removeToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  return (
    <ToastContext.Provider value={{ toasts, addToast, removeToast }}>
      {children}
      <ToastContainer toasts={toasts} onRemove={removeToast} />
    </ToastContext.Provider>
  );
}

interface ToastContainerProps {
  toasts: Toast[];
  onRemove: (id: string) => void;
}

function ToastContainer({ toasts, onRemove }: ToastContainerProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      role="log"
      className="fixed right-4 bottom-4 left-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96"
      aria-live="polite"
      aria-label="通知"
    >
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onRemove={onRemove} />
      ))}
    </div>
  );
}

interface ToastItemProps {
  toast: Toast;
  onRemove: (id: string) => void;
}

function ToastItem({ toast, onRemove }: ToastItemProps) {
  const styles = {
    success: { Icon: Check, box: 'border-accent/50', icon: 'text-accent' },
    error: { Icon: XCircle, box: 'border-danger/60', icon: 'text-danger' },
    warning: { Icon: AlertTriangle, box: 'border-warning/50', icon: 'text-warning' },
    info: { Icon: Info, box: 'border-info/50', icon: 'text-info' },
  };
  const { Icon, box, icon } = styles[toast.type];

  const typeLabels = {
    success: '成功',
    error: 'エラー',
    warning: '警告',
    info: '情報',
  };

  return (
    <div
      role="alert"
      aria-atomic="true"
      className={`animate-slide-in flex items-start gap-3 rounded-md border bg-raised py-3 pr-2 pl-4 shadow-lg shadow-black/40 ${box}`}
    >
      <Icon aria-hidden="true" className={`mt-0.5 h-4 w-4 shrink-0 ${icon}`} />
      <span className="min-w-0 flex-1 text-sm wrap-anywhere">
        <span className="sr-only">{typeLabels[toast.type]}: </span>
        {toast.message}
      </span>
      <button
        type="button"
        onClick={() => onRemove(toast.id)}
        className="-my-1 shrink-0 rounded-sm p-1.5 text-fg-muted transition-colors hover:text-fg"
        aria-label="通知を閉じる"
      >
        <X aria-hidden="true" className="h-4 w-4" />
      </button>
    </div>
  );
}
