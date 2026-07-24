import { forwardRef, useId } from 'react';
import './Radio.css';

/**
 * Same hidden-native-input pattern as Checkbox. Group radios by giving
 * them the same `name`; the inner dot scales in with a spring when
 * selected.
 */
export const Radio = forwardRef(function Radio(
  { label, disabled = false, id, className = '', ...rest },
  ref
) {
  const generatedId = useId();
  const radioId = id || generatedId;

  return (
    <label
      htmlFor={radioId}
      className={[
        'matcha-radio',
        disabled ? 'matcha-radio--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
    >
      <input
        ref={ref}
        id={radioId}
        type="radio"
        disabled={disabled}
        className="matcha-radio__input"
        {...rest}
      />
      <span className="matcha-radio__circle" aria-hidden="true">
        <span className="matcha-radio__dot" />
      </span>
      {label && <span className="matcha-radio__label">{label}</span>}
    </label>
  );
});
