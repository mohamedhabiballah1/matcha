import { forwardRef } from 'react';
import { motion } from 'framer-motion';
import { useTheme } from '../../../context/ThemeContext';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import './ThemeToggle.css';

/**
 * Sun/moon icon that morphs between states on click. A single SVG whose
 * rays fade/scale away in dark mode rather than swapping icons outright,
 * so the transition reads as one shape changing, not a hard cut.
 */
export const ThemeToggle = forwardRef(function ThemeToggle(
  { className = '', ...rest },
  ref
) {
  const { theme, toggleTheme } = useTheme();
  const reduced = useReducedMotion();
  const isDark = theme === 'dark';

  const spring = reduced
    ? { duration: 0 }
    : { type: 'spring', stiffness: 300, damping: 20 };

  return (
    <button
      ref={ref}
      type="button"
      onClick={toggleTheme}
      className={`theme-toggle ${className}`}
      aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
      aria-pressed={isDark}
      {...rest}
    >
      <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
      >
        {/* core disc: sun body <-> moon body, via animated radius + mask offset */}
        <motion.circle
          initial={false}
          cx={12}
          cy={12}
          fill="currentColor"
          animate={{ r: isDark ? 8 : 5 }}
          transition={spring}
        />
        {/* moon mask: slides over the disc to carve out a crescent */}
        <motion.circle
          initial={false}
          r={8.5}
          fill="var(--surface)"
          animate={
            isDark
              ? { cx: 17, cy: 8, opacity: 1 }
              : { cx: 26, cy: 12, opacity: 0 }
          }
          transition={spring}
        />
        {/* sun rays: fade and retract in dark mode */}
        {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
          <motion.line
            key={deg}
            x1="12"
            y1="3"
            x2="12"
            y2="5.5"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            transform={`rotate(${deg} 12 12)`}
            animate={{ opacity: isDark ? 0 : 1, scale: isDark ? 0.5 : 1 }}
            transition={spring}
            style={{ transformOrigin: '12px 12px' }}
          />
        ))}
      </svg>
    </button>
  );
});
