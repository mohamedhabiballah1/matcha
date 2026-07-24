import { forwardRef, useId } from 'react';
import './Select.css';

/**
 * Native <select> styled to match Input. A native element (not a custom
 * dropdown) keeps keyboard navigation, mobile pickers, and screen-reader
 * behaviour for free - the right trade-off for the handful of selects
 * this app needs (gender, orientation, sort order).
 *
 * @param {{value: string, label: string}[]} options
 * @param {string} placeholder - rendered as a disabled empty option.
 */
export const Select = forwardRef(function Select(
  {
    label,
    options = [],
    placeholder,
    error,
    hint,
    required = false,
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const selectId = id || generatedId;
  const message = error || hint;

  return (
    <div className={`matcha-select-group ${className}`}>
      {label && (
        <label htmlFor={selectId} className="matcha-select-group__label">
          {label}
          {required && (
            <span className="matcha-select-group__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}

      <div
        className={[
          'matcha-select-group__wrapper',
          error ? 'matcha-select-group__wrapper--error' : '',
          disabled ? 'matcha-select-group__wrapper--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <select
          ref={ref}
          id={selectId}
          disabled={disabled}
          required={required}
          aria-invalid={!!error}
          aria-describedby={message ? `${selectId}-message` : undefined}
          className="matcha-select-group__field"
          {...rest}
        >
          {placeholder && (
            <option value="" disabled>
              {placeholder}
            </option>
          )}
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        {/* chevron */}
        <svg
          className="matcha-select-group__chevron"
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
        >
          <path d="M6 9l6 6 6-6" />
        </svg>
      </div>

      <div className="matcha-select-group__footer">
        {message && (
          <span
            id={`${selectId}-message`}
            className={
              error ? 'matcha-select-group__error' : 'matcha-select-group__hint'
            }
          >
            {message}
          </span>
        )}
      </div>
    </div>
  );
});
