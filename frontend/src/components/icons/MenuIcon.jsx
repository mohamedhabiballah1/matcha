export function MenuIcon({ size = 22, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      aria-hidden="true"
      {...rest}
    >
      <path d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}
