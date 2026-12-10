'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CheckCircle2,
  AlertTriangle,
  AlertCircle,
  Info,
  X,
} from 'lucide-react';

export type ToastType = 'success' | 'warning' | 'error' | 'info';

export interface ToastInput {
  type: ToastType;
  title: string;
  description?: string;
  durationMs?: number;
}

interface ToastItem extends ToastInput {
  id: number;
}

interface ToastContextValue {
  toast: (input: ToastInput) => void;
  dismiss: (id: number) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

export function ToastProvider({ children }: { children: React.ReactNode }) {
  const [toasts, setToasts] = useState<ToastItem[]>([]);
  const nextId = useRef(1);

  const dismiss = useCallback((id: number) => {
    setToasts((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toast = useCallback(
    (input: ToastInput) => {
      const id = nextId.current++;
      const duration = input.durationMs ?? 3200;

      setToasts((prev) => [...prev.slice(-2), { ...input, id }]);

      window.setTimeout(() => {
        dismiss(id);
      }, duration);
    },
    [dismiss]
  );

  const value = useMemo(() => ({ toast, dismiss }), [toast, dismiss]);

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div
        aria-live="polite"
        aria-atomic="true"
        className="pointer-events-none fixed top-16 left-4 right-4 z-[60] flex flex-col gap-2 md:bottom-6 md:left-auto md:right-6 md:top-auto md:w-96"
      >
        {toasts.map((item) => (
          <ToastCard key={item.id} item={item} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

function ToastCard({
  item,
  onDismiss,
}: {
  item: ToastItem;
  onDismiss: (id: number) => void;
}) {
  const styles: Record<
    ToastType,
    { container: string; icon: React.ReactNode }
  > = {
    success: {
      container: 'border-[#C8E4D3] bg-[#FFFFFF] text-[#241610]',
      icon: <CheckCircle2 className="h-4 w-4 shrink-0 text-[#2D6A4F]" />,
    },
    warning: {
      container: 'border-[#F3DFB2] bg-[#FFFFFF] text-[#241610]',
      icon: <AlertTriangle className="h-4 w-4 shrink-0 text-[#A16207]" />,
    },
    error: {
      container: 'border-[#F6C8C5] bg-[#FFFFFF] text-[#241610]',
      icon: <AlertCircle className="h-4 w-4 shrink-0 text-[#B91C1C]" />,
    },
    info: {
      container: 'border-[#E7DDD2] bg-[#241610] text-[#FAF5EE]',
      icon: <Info className="h-4 w-4 shrink-0 text-[#E6A57E]" />,
    },
  };

  const variant = styles[item.type];
  const isDark = item.type === 'info';

  return (
    <div
      role="status"
      className={`pointer-events-auto flex items-start gap-2.5 rounded-2xl border px-3.5 py-3 shadow-lg ${variant.container}`}
    >
      <div className="mt-0.5">{variant.icon}</div>
      <div className="min-w-0 flex-1">
        <p className="text-xs font-bold leading-snug">{item.title}</p>
        {item.description && (
          <p
            className={`mt-0.5 line-clamp-2 text-xs leading-snug ${
              isDark ? 'text-[#D9C7BA]' : 'text-[#6E5649]'
            }`}
          >
            {item.description}
          </p>
        )}
      </div>
      <button
        type="button"
        onClick={() => onDismiss(item.id)}
        aria-label="Tutup notifikasi"
        className={`rounded-lg p-1 transition-colors ${
          isDark
            ? 'text-[#D9C7BA] hover:bg-white/10 hover:text-white'
            : 'text-[#9C8476] hover:bg-[#F4ECE2] hover:text-[#241610]'
        }`}
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}

export function useToast(): ToastContextValue {
  const ctx = useContext(ToastContext);
  if (!ctx) {
    throw new Error('useToast must be used within a ToastProvider');
  }
  return ctx;
}
