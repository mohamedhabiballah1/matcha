import './FormErrorList.css';

/**
 * General error banner for form submissions. The backend's hand-written
 * validation returns a flat array of message strings, not keyed by
 * field (DESIGN.md §11.6 decision log) - this renders that list above
 * the form rather than pretending per-field errors exist.
 *
 * @param {string[] | undefined} errors
 */
export function FormErrorList({ errors }) {
  if (!errors || errors.length === 0) return null;

  return (
    <div className="matcha-form-errors" role="alert">
      <ul>
        {errors.map((message, i) => (
          <li key={i}>{message}</li>
        ))}
      </ul>
    </div>
  );
}
