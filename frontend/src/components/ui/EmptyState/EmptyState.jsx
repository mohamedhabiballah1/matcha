import './EmptyState.css';

/**
 * Rendered wherever a list can be empty (matches, chat, visitors,
 * search results...). Keep the copy specific: say what would populate
 * the list and offer the action that gets the user there.
 *
 * @param {import('react').ReactNode} icon - optional illustration slot.
 * @param {string} title
 * @param {string} description
 * @param {import('react').ReactNode} action - usually a <Button>.
 */
export function EmptyState({ icon, title, description, action, className = '', ...rest }) {
  return (
    <div className={`matcha-empty ${className}`} {...rest}>
      {icon && <div className="matcha-empty__icon">{icon}</div>}
      <h3 className="matcha-empty__title">{title}</h3>
      {description && <p className="matcha-empty__description">{description}</p>}
      {action && <div className="matcha-empty__action">{action}</div>}
    </div>
  );
}
