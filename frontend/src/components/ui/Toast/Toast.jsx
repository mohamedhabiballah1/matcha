import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import './Toast.css';

/**
 * Presentational toast. Driven by ToastContext (useToast) - this
 * component doesn't manage its own timing or stacking; the caller
 * supplies Framer Motion props (initial/animate/exit/transition/layout)
 * for the enter/exit choreography via ...rest.
 *
 * @param {'info'|'success'|'error'} variant
 */
export const Toast = forwardRef(function Toast(
  { variant = 'info', children, onClick, className = '', ...rest },
  ref
) {
  return (
    <motion.div
      ref={ref}
      role="status"
      onClick={onClick}
      className={`matcha-toast matcha-toast--${variant} ${className}`}
      {...rest}
    >
      {children}
    </motion.div>
  );
});
