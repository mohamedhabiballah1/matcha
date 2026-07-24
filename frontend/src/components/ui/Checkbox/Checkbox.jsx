import { forwardRef, useId } from 'react';
import './Checkbox.css';

/**
 * A real <input type="checkbox"> (visually hidden but focusable) with a
 * custom box drawn beside it - keeps native semantics, keyboard toggling
 * and form participation. The check mark draws itself in via
 * stroke-dashoffset when checked.
 */
export const Checkbox = forwardRef(function Checkbox(
  { label, disabled = false, id, className = '', ...rest },
  ref
) {
  const generatedId = useId();
  const boxId = id || generatedId;

  return (
    <label
      htmlFor={boxId}
      className={[
        'matcha-checkbox',
        disabled ? 'matcha-checkbox--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        ref={ref}
        id={boxId}
        type="checkbox"
        disabled={disabled}
        className="matcha-checkbox__input"
        {...rest}
      />
      <span className="matcha-checkbox__box" aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" className="matcha-checkbox__mark">
          <path
            d="M5 12.5l4.5 4.5L19 7.5"
            stroke="currentColor"
            strokeWidth="3"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
      {label && <span className="matcha-checkbox__label">{label}</span>}
    </label>
  );
});
