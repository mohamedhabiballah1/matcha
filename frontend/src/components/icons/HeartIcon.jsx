export function HeartIcon({ size = 20, ...rest }) {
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
      <path d="M12 20s-7-4.35-9.5-8.5C.7 8.2 2 4.5 5.5 4c2-.3 3.6.7 6.5 3 2.9-2.3 4.5-3.3 6.5-3 3.5.5 4.8 4.2 3 7.5C19 15.65 12 20 12 20z" />
    </svg>
  );
}
