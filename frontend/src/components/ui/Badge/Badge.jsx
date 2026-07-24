import { forwardRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import './Badge.css';

/**
 * Unread-count badge for the header (messages / notifications). Springs
 * in when it appears and pops on every count change (keyed remount).
 * Renders nothing at count 0. Counts above 99 render as "99+".
 *
 * @param {number} count
 * @param {string} label - screen-reader text, e.g. "unread messages".
 */
export const Badge = forwardRef(function Badge(
  { count = 0, label = 'unread', className = '', ...rest },
  ref
) {
  const reduced = useReducedMotion();
  const display = count > 99 ? '99+' : String(count);

  return (
    <AnimatePresence>
      {count > 0 && (
        <motion.span
          ref={ref}
          key={display}
          className={`matcha-badge ${className}`}
          initial={reduced ? false : { scale: 0.4, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={reduced ? { opacity: 0 } : { scale: 0.4, opacity: 0 }}
          transition={
            reduced
              ? { duration: 0.1 }
              : { type: 'spring', stiffness: 600, damping: 20 }
          }
          role="status"
          aria-label={`${count} ${label}`}
          {...rest}
        >
          {display}
        </motion.span>
      )}
    </AnimatePresence>
  );
});
