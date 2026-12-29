import { createContext, useCallback, useContext, useRef, useState, type ReactNode } from "react";

type ToastFn = (msg: string) => void;

const ToastContext = createContext<ToastFn>(() => {});

export function useToast() {
  return useContext(ToastContext);
}

export function ToastProvider({ children }: { children: ReactNode }) {
  const [message, setMessage] = useState<string | null>(null);
  const timer = useRef<number | null>(null);

  const toast = useCallback<ToastFn>((msg) => {
    setMessage(msg);
    if (timer.current) window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => setMessage(null), 4200);
  }, []);

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {message ? (
        <div
          role="status"
          className="fixed bottom-5 left-1/2 z-[70] max-w-[90vw] -translate-x-1/2 rounded-lg bg-ink px-4.5 py-2.5 text-center font-semibold text-bg shadow-lg"
        >
          {message}
        </div>
      ) : null}
    </ToastContext.Provider>
  );
}
