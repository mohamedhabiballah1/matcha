import './Spinner.css';

/**
 * A ring spinner. Colour follows currentColor so it matches whatever
 * context it's dropped into (a button's text colour, an inline muted
 * colour, etc). Respects prefers-reduced-motion via CSS media query
 * (spins slower rather than stopping entirely, so it still communicates
 * "busy" without being disorienting).
 */
export function Spinner({ size = 18, className = '', ...rest }) {
  return (
    <svg
      className={`matcha-spinner ${className}`}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      role="status"
      aria-label="Loading"
      {...rest}
    >
      <circle
        className="matcha-spinner__track"
        cx="12"
        cy="12"
        r="9.5"
        stroke="currentColor"
        strokeOpacity="0.18"
        strokeWidth="3"
      />
      <path
        className="matcha-spinner__head"
        d="M21.5 12a9.5 9.5 0 0 0-9.5-9.5"
        stroke="currentColor"
        strokeWidth="3"
        strokeLinecap="round"
      />
    </svg>
  );
}
