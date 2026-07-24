import { createContext, useContext, useCallback, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../hooks/useReducedMotion';
import { Toast } from '../components/ui/Toast/Toast';
import './ToastContext.css';

const ToastContext = createContext(null);

let nextId = 0;

/**
 * Global toast queue. Call useToast().show(message, { variant, duration })
 * from anywhere - no <Toast> component needs to be mounted locally.
 * Stacked, auto-dismissing, full-width at the top on mobile and a
 * bottom-right stack from md up (DESIGN.md §9.3).
 */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef(new Map());
  const reduced = useReducedMotion();

  const dismiss = useCallback((id) => {
    setToasts((current) => current.filter((t) => t.id !== id));
    const timer = timers.current.get(id);
    if (timer) {
      clearTimeout(timer);
      timers.current.delete(id);
    }
  }, []);

  const show = useCallback(
    (message, { variant = 'info', duration = 4000 } = {}) => {
      const id = nextId++;
      setToasts((current) => [...current, { id, message, variant }]);
      if (duration > 0) {
        const timer = setTimeout(() => dismiss(id), duration);
        timers.current.set(id, timer);
      }
      return id;
    },
    [dismiss]
  );

  return (
    <ToastContext.Provider value={{ show, dismiss }}>
      {children}
      {createPortal(
        <div className="matcha-toast-stack" role="region" aria-live="polite" aria-label="Notifications">
          <AnimatePresence>
            {toasts.map((t) => (
              <Toast
                key={t.id}
                variant={t.variant}
                layout={!reduced}
                initial={reduced ? { opacity: 0 } : { opacity: 0, y: -16, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={reduced ? { opacity: 0 } : { opacity: 0, x: 40 }}
                transition={{ duration: reduced ? 0.1 : 0.22, ease: [0.22, 0.61, 0.36, 1] }}
                onClick={() => dismiss(t.id)}
              >
                {t.message}
              </Toast>
            ))}
          </AnimatePresence>
        </div>,
        document.body
      )}
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast must be used within a ToastProvider');
  return ctx;
}
