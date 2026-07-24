export function UsersIcon({ size = 20, ...rest }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      <circle cx="9" cy="8" r="3.25" />
      <path d="M3.5 19c.7-3.4 3-5.2 5.5-5.2s4.8 1.8 5.5 5.2" />
      <path d="M15.5 5.5a3 3 0 0 1 0 5.8" />
      <path d="M17.5 13.6c2.1.5 3.6 2.2 4.1 5.1" />
    </svg>
  );
}
