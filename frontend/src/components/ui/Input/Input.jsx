import { forwardRef, useId, useState } from 'react';
import { EyeIcon } from '../../icons/EyeIcon';
import { EyeOffIcon } from '../../icons/EyeOffIcon';
import './Input.css';

/**
 * Fixed label above the field (not floating - DESIGN.md says pick one and
 * stay consistent). Error/hint text lives in a footer with a reserved
 * min-height so switching between "no message", "hint", and "error" never
 * shifts layout.
 *
 * @param {string} label
 * @param {string} error - when set, wins over `hint` and turns the border red.
 * @param {string} hint
 * @param {import('react').ReactNode} icon - leading icon.
 * @param {boolean} required
 */
export const Input = forwardRef(function Input(
  {
    label,
    type = 'text',
    error,
    hint,
    icon = null,
    required = false,
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const isPassword = type === 'password';
  const [revealed, setRevealed] = useState(false);
  const resolvedType = isPassword && revealed ? 'text' : type;

  const message = error || hint;

  return (
    <div className={`matcha-input-group ${className}`}>
      {label && (
        <label htmlFor={inputId} className="matcha-input-group__label">
          {label}
          {required && (
            <span className="matcha-input-group__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}

      <div
        className={[
          'matcha-input-group__wrapper',
          error ? 'matcha-input-group__wrapper--error' : '',
          disabled ? 'matcha-input-group__wrapper--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        {icon && <span className="matcha-input-group__icon">{icon}</span>}

        <input
          ref={ref}
          id={inputId}
          type={resolvedType}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={message ? `${inputId}-message` : undefined}
          className="matcha-input-group__field"
          {...rest}
        />

        {isPassword && (
          <button
            type="button"
            className="matcha-input-group__toggle"
            onClick={() => setRevealed((v) => !v)}
            aria-label={revealed ? 'Hide password' : 'Show password'}
            tabIndex={-1}
          >
            {revealed ? <EyeOffIcon size={16} /> : <EyeIcon size={16} />}
          </button>
        )}
      </div>

      <div className="matcha-input-group__footer">
        {message && (
          <span
            id={`${inputId}-message`}
            className={
              error
                ? 'matcha-input-group__error'
                : 'matcha-input-group__hint'
            }
          >
            {message}
          </span>
        )}
      </div>
    </div>
  );
});
