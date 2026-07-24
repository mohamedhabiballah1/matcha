import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';

/**
 * Per-page entrance: fade + 8px upward slide (DESIGN.md §8). A full
 * cross-route AnimatePresence exit/enter choreography is a router-level
 * concern for later; this covers each page's own mount animation, which
 * is what §11.7's "animates its entrance" requires page by page.
 */
export function PageTransition({ children }) {
  const reduced = useReducedMotion();

  return (
    <motion.div
      initial={reduced ? false : { opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.38, ease: [0.22, 0.61, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
