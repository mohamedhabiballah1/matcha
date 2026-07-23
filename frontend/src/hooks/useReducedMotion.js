import { useMediaQuery } from './useMediaQuery';

/**
 * True when the user has requested reduced motion at the OS level.
 * Every animated component must check this and degrade to instant/opacity-only.
 */
export function useReducedMotion() {
  return useMediaQuery('(prefers-reduced-motion: reduce)');
}
