import { forwardRef, useId } from 'react';
import './Toggle.css';

/**
 * Switch built on a hidden checkbox (role="switch" for semantics). The
 * thumb slides with a spring ease; the track colour cross-fades to
 * accent when on.
 */
export const Toggle = forwardRef(function Toggle(
  { label, disabled = false, id, className = '', ...rest },
  ref
) {
  const generatedId = useId();
  const toggleId = id || generatedId;

  return (
    <label
      htmlFor={toggleId}
      className={[
        'matcha-toggle',
        disabled ? 'matcha-toggle--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        ref={ref}
        id={toggleId}
        type="checkbox"
        role="switch"
        disabled={disabled}
        className="matcha-toggle__input"
        {...rest}
      />
      <span className="matcha-toggle__track" aria-hidden="true">
        <span className="matcha-toggle__thumb" />
      </span>
      {label && <span className="matcha-toggle__label">{label}</span>}
    </label>
  );
});
