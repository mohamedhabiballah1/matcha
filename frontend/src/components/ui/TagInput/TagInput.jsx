import { forwardRef, useId, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useReducedMotion } from '../../../hooks/useReducedMotion';
import './TagInput.css';

/**
 * Controlled chip input for interest tags (#vegan #geek ...).
 *
 * @param {string[]} value - current tags.
 * @param {(tags: string[]) => void} onChange
 * @param {string[]} suggestions - autocomplete list (matched on the
 *   current text, minus already-picked tags). Pass a static list, or
 *   pair with `onInputChange` to debounce-fetch from the backend.
 * @param {(text: string) => void} onInputChange - fires on every
 *   keystroke, for backend-driven autocomplete (debounce in the caller).
 * @param {number} maxTags
 *
 * Enter or comma adds the typed tag; Backspace on an empty field removes
 * the last one. Tags are normalised to lowercase, no leading '#'
 * (rendered with one instead).
 */
export const TagInput = forwardRef(function TagInput(
  {
    label,
    value = [],
    onChange,
    suggestions = [],
    onInputChange,
    maxTags = 10,
    error,
    hint,
    disabled = false,
    placeholder = 'Add a tag…',
    id,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const inputId = id || generatedId;
  const [text, setText] = useState('');
  const reduced = useReducedMotion();

  const normalise = (raw) => raw.trim().toLowerCase().replace(/^#/, '');

  const addTag = (raw) => {
    const tag = normalise(raw);
    if (!tag) return;
    if (value.includes(tag)) {
      setText('');
      return;
    }
    if (value.length >= maxTags) return;
    onChange([...value, tag]);
    setText('');
  };

  const removeTag = (tag) => {
    onChange(value.filter((t) => t !== tag));
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault();
      addTag(text);
    } else if (e.key === 'Backspace' && text === '' && value.length > 0) {
      removeTag(value[value.length - 1]);
    }
  };

  const matching = text.trim()
    ? suggestions
        .filter(
          (s) =>
            s.toLowerCase().includes(text.trim().toLowerCase()) &&
            !value.includes(normalise(s))
        )
        .slice(0, 6)
    : [];

  const message = error || hint;
  const chipMotion = reduced
    ? {}
    : {
        initial: { scale: 0.6, opacity: 0 },
        animate: { scale: 1, opacity: 1 },
        exit: { scale: 0.6, opacity: 0 },
        transition: { type: 'spring', stiffness: 500, damping: 30 },
      };

  return (
    <div className={`matcha-taginput ${className}`}>
      {label && (
        <label htmlFor={inputId} className="matcha-taginput__label">
          {label}
        </label>
      )}

      <div
        className={[
          'matcha-taginput__wrapper',
          error ? 'matcha-taginput__wrapper--error' : '',
          disabled ? 'matcha-taginput__wrapper--disabled' : '',
        ]
          .filter(Boolean)
          .join(' ')}
      >
        <AnimatePresence initial={false}>
          {value.map((tag) => (
            <motion.span key={tag} layout={!reduced} className="matcha-taginput__chip" {...chipMotion}>
              #{tag}
              <button
                type="button"
                className="matcha-taginput__remove"
                onClick={() => removeTag(tag)}
                disabled={disabled}
                aria-label={`Remove tag ${tag}`}
              >
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true">
                  <path d="M6 6l12 12M18 6L6 18" />
                </svg>
              </button>
            </motion.span>
          ))}
        </AnimatePresence>

        <input
          ref={ref}
          id={inputId}
          type="text"
          value={text}
          disabled={disabled || value.length >= maxTags}
          placeholder={value.length >= maxTags ? `Max ${maxTags} tags` : placeholder}
          onChange={(e) => {
            setText(e.target.value);
            onInputChange?.(e.target.value);
          }}
          onKeyDown={onKeyDown}
          onBlur={() => addTag(text)}
          aria-invalid={!!error}
          aria-describedby={message ? `${inputId}-message` : undefined}
          className="matcha-taginput__field"
          {...rest}
        />
      </div>

      {matching.length > 0 && (
        <ul className="matcha-taginput__suggestions">
          {matching.map((s) => (
            <li key={s}>
              {/* onMouseDown so it fires before the input's blur */}
              <button
                type="button"
                className="matcha-taginput__suggestion"
                onMouseDown={(e) => {
                  e.preventDefault();
                  addTag(s);
                }}
              >
                #{normalise(s)}
              </button>
            </li>
          ))}
        </ul>
      )}

      <div className="matcha-taginput__footer">
        {message && (
          <span
            id={`${inputId}-message`}
            className={error ? 'matcha-taginput__error' : 'matcha-taginput__hint'}
          >
            {message}
          </span>
        )}
        <span className="matcha-taginput__count">
          {value.length}/{maxTags}
        </span>
      </div>
    </div>
  );
});
