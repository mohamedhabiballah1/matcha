import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { useReducedMotion } from '../../hooks/useReducedMotion';
import './Logo.css';

/**
 * The Matcha mark: a faceted "M" built from angular planes (low-poly, echoing
 * the subject's cover art) with one curved facet at the base so it reads
 * warm rather than purely technical. Uses currentColor throughout, so it
 * inverts automatically with the theme - set `color` via CSS on an ancestor,
 * or pass a `className` that sets it.
 *
 * @param {number} size - pixel size of the mark (square). Default 32.
 * @param {'mark'|'full'} variant - 'mark' is icon-only, 'full' adds the
 *   "matcha" wordmark beside it.
 * @param {boolean} animated - plays a slow facet shimmer loop. Reserved for
 *   the landing page hero; every other usage should leave this false so the
 *   mark stays static in the header/footer/etc.
 */
export const Logo = forwardRef(function Logo(
  { size = 32, variant = 'mark', animated = false, className = '', ...rest },
  ref
) {
  const reduced = useReducedMotion();
  const shimmer = animated && !reduced;

  const facetTransition = (delay) => ({
    duration: 3.2,
    delay,
    repeat: Infinity,
    repeatType: 'mirror',
    ease: 'easeInOut',
  });

  return (
    <span
      ref={ref}
      className={`matcha-logo matcha-logo--${variant} ${className}`}
      {...rest}
    >
      <svg
        width={size}
        height={size}
        viewBox="0 0 40 40"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="matcha-logo__mark"
      >
        {/* base M silhouette - two legs + centre V */}
        <path
          d="M8 32V10l12 14 12-14v22h-6V18l-6 8-6-8v14z"
          fill="currentColor"
        />
        {/* angular facet: highlight plane on the left leg */}
        <motion.path
          d="M8 10l6 8-6 2z"
          fill="currentColor"
          fillOpacity={0.18}
          animate={shimmer ? { fillOpacity: [0.18, 0.32, 0.18] } : undefined}
          transition={shimmer ? facetTransition(0) : undefined}
        />
        {/* angular facet: highlight plane on the right leg (mirrored) */}
        <motion.path
          d="M32 10l-6 8 6 2z"
          fill="currentColor"
          fillOpacity={0.18}
          animate={shimmer ? { fillOpacity: [0.18, 0.32, 0.18] } : undefined}
          transition={shimmer ? facetTransition(0.6) : undefined}
        />
        {/* the one curved facet: softens the sharp point where the V lands */}
        <motion.path
          d="M17 25.5c1.5 2 4.5 2 6 0 1 2.2-1 4.5-3 4.5s-4-2.3-3-4.5z"
          fill="currentColor"
          fillOpacity={0.28}
          animate={shimmer ? { fillOpacity: [0.28, 0.45, 0.28] } : undefined}
          transition={shimmer ? facetTransition(1.2) : undefined}
        />
      </svg>

      {variant === 'full' && <span className="matcha-logo__wordmark">matcha</span>}
    </span>
  );
});
