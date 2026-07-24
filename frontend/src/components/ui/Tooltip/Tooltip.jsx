import './Tooltip.css';

/**
 * CSS-only tooltip on hover/focus. Wraps its child; the child must be
 * focusable for keyboard users to see the tip. For anything richer
 * (interactive content, delays, portals) build a dedicated component -
 * this covers the simple "what does this icon mean" case.
 *
 * @param {string} text
 * @param {'top'|'bottom'} position
 */
export function Tooltip({ text, position = 'top', className = '', children, ...rest }) {
  return (
    <span className={`matcha-tooltip matcha-tooltip--${position} ${className}`} {...rest}>
      {children}
      <span className="matcha-tooltip__bubble" role="tooltip">
        {text}
      </span>
    </span>
  );
}
