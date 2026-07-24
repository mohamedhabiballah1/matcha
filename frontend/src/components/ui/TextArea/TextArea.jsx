import { forwardRef, useId, useRef, useCallback, useEffect } from 'react';
import './TextArea.css';

/**
 * Auto-growing textarea. Same label/error/hint anatomy as Input (fixed
 * label above, reserved footer space so messages never shift layout).
 * Grows by measuring scrollHeight on input; capped by max-height in CSS
 * after which it scrolls internally.
 */
export const TextArea = forwardRef(function TextArea(
  {
    label,
    error,
    hint,
    required = false,
    disabled = false,
    rows = 3,
    maxLength,
    value,
    onChange,
    id,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const areaId = id || generatedId;
  const innerRef = useRef(null);

  // Merge the forwarded ref with our own (we need it for measuring).
  const setRefs = useCallback(
    (node) => {
      innerRef.current = node;
      if (typeof ref === 'function') ref(node);
      else if (ref) ref.current = node;
    },
    [ref]
  );

  const resize = useCallback(() => {
    const el = innerRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${el.scrollHeight}px`;
  }, []);

  // Resize when the value changes from outside (e.g. form reset, prefill).
  useEffect(() => {
    resize();
  }, [value, resize]);

  const message = error || hint;
  const showCount = typeof maxLength === 'number';

  return (
    <div className={`matcha-textarea-group ${className}`}>
      {label && (
        <label htmlFor={areaId} className="matcha-textarea-group__label">
          {label}
          {required && (
            <span className="matcha-textarea-group__required" aria-hidden="true">
              {' '}
              *
            </span>
          )}
        </label>
      )}

      <div
        className={[
          'matcha-textarea-group__wrapper',
          error ? 'matcha-textarea-group__wrapper--error' : '',
          disabled ? 'matcha-textarea-group__wrapper--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <textarea
          ref={setRefs}
          id={areaId}
          rows={rows}
          maxLength={maxLength}
          disabled={disabled}
          required={required}
          value={value}
          onChange={onChange}
          onInput={resize}
          aria-invalid={!!error}
          aria-describedby={message ? `${areaId}-message` : undefined}
          className="matcha-textarea-group__field"
          {...rest}
        />
      </div>

      <div className="matcha-textarea-group__footer">
        {message && (
          <span
            id={`${areaId}-message`}
            className={
              error
                ? 'matcha-textarea-group__error'
                : 'matcha-textarea-group__hint'
            }
          >
            {message}
          </span>
        )}
        {showCount && (
          <span className="matcha-textarea-group__count">
            {(value || '').length}/{maxLength}
          </span>
        )}
      </div>
    </div>
  );
});
