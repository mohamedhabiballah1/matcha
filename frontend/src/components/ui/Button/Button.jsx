import { forwardRef } from 'react';
import { Link } from 'react-router-dom';
import { Spinner } from '../Spinner/Spinner';
import './Button.css';

/**
 * @param {'primary'|'secondary'|'ghost'|'danger'|'warm'} variant
 * @param {'sm'|'md'|'lg'} size
 * @param {boolean} loading - shows a spinner cross-faded over the label
 *   without changing the button's width (label stays in flow, just hidden).
 * @param {boolean} fullWidth
 * @param {import('react').ReactNode} iconLeft
 * @param {import('react').ReactNode} iconRight
 * @param {string} to - renders as a router Link with identical styling
 *   instead of a <button>, for nav actions (e.g. "Sign up" -> /register).
 */
export const Button = forwardRef(function Button(
  {
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled = false,
    fullWidth = false,
    iconLeft = null,
    iconRight = null,
    type = 'button',
    to,
    className = '',
    children,
    ...rest
  },
  ref
) {
  const isDisabled = disabled || loading;

  const classes = [
    'matcha-btn',
    `matcha-btn--${variant}`,
    `matcha-btn--${size}`,
    fullWidth ? 'matcha-btn--full' : '',
    loading ? 'matcha-btn--loading' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  const content = (
    <>
      <span className="matcha-btn__content">
        {iconLeft && <span className="matcha-btn__icon">{iconLeft}</span>}
        {children}
        {iconRight && <span className="matcha-btn__icon">{iconRight}</span>}
      </span>
      {loading && (
        <span className="matcha-btn__spinner">
          <Spinner size={size === 'sm' ? 14 : 16} />
        </span>
      )}
    </>
  );

  if (to && !isDisabled) {
    return (
      <Link ref={ref} to={to} className={classes} aria-busy={loading} {...rest}>
        {content}
      </Link>
    );
  }

  return (
    <button
      ref={ref}
      type={type}
      disabled={isDisabled}
      aria-busy={loading}
      className={classes}
      {...rest}
    >
      {content}
    </button>
  );
});
