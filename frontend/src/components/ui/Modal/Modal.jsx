import { useEffect, useRef, useCallback } from 'react';
import { createPortal } from 'react-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { useMediaQuery } from '../../../hooks/useMediaQuery';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import './Modal.css';

const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Dialog rendered in a portal. Centred box from md up; bottom sheet on
 * phones (slides up, rounded top corners - DESIGN.md §9.3). Backdrop
 * click, the close button, and Esc all call onClose. Focus is trapped
 * inside while open and returned to the opener on close; body scroll is
 * locked.
 *
 * @param {boolean} open
 * @param {() => void} onClose
 * @param {string} title - required for the accessible name.
 */
export function Modal({ open, onClose, title, children, className = '' }) {
  const panelRef = useRef(null);
  const previouslyFocused = useRef(null);
  const isSheet = !useMediaQuery('(min-width: 768px)');
  const reduced = useReducedMotion();

  // Body scroll lock while open.
  useEffect(() => {
    if (!open) return;
    const original = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = original;
    };
  }, [open]);

  // Focus management: remember the opener, focus the panel, restore after.
  useEffect(() => {
    if (!open) return;
    previouslyFocused.current = document.activeElement;
    // Focus the first focusable element in the panel (or the panel itself).
    requestAnimationFrame(() => {
      const panel = panelRef.current;
      if (!panel) return;
      const first = panel.querySelector(FOCUSABLE);
      (first || panel).focus();
    });
    return () => {
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  const onKeyDown = useCallback(
    (e) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
        return;
      }
      if (e.key !== 'Tab') return;

      // Focus trap: wrap Tab / Shift+Tab at the edges.
      const panel = panelRef.current;
      if (!panel) return;
      const focusables = Array.from(panel.querySelectorAll(FOCUSABLE));
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    },
    [onClose]
  );

  const panelMotion = reduced
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.1 },
      }
    : isSheet
    ? {
        initial: { y: '100%' },
        animate: { y: 0 },
        exit: { y: '100%' },
        transition: { type: 'spring', stiffness: 380, damping: 36 },
      }
    : {
        initial: { opacity: 0, scale: 0.94 },
        animate: { opacity: 1, scale: 1 },
        exit: { opacity: 0, scale: 0.94 },
        transition: { duration: 0.22, ease: [0.22, 0.61, 0.36, 1] },
      };

  return createPortal(
    <AnimatePresence>
      {open && (
        <div className="matcha-modal" onKeyDown={onKeyDown}>
          <motion.div
            className="matcha-modal__backdrop"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: reduced ? 0.1 : 0.22 }}
          />
          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={title}
            tabIndex={-1}
            className={`matcha-modal__panel ${
              isSheet ? 'matcha-modal__panel--sheet' : ''
            } ${className}`}
            {...panelMotion}
          >
            <header className="matcha-modal__header">
              <h2 className="matcha-modal__title">{title}</h2>
              <button
                type="button"
                className="matcha-modal__close"
                onClick={onClose}
                aria-label="Close dialog"
              >
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </header>
            <div className="matcha-modal__content">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>,
    document.body
  );
}
