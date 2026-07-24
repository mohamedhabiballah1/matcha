import { forwardRef } from 'react';
import './Card.css';

/**
 * Plain surface container. `interactive` adds the hover lift; use it
 * when the whole card is clickable.
 */
export const Card = forwardRef(function Card(
  { interactive = false, className = '', children, ...rest },
  ref
) {
  return (
    <div
      ref={ref}
      className={[
        'matcha-card',
        interactive ? 'matcha-card--interactive' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {children}
    </div>
  );
});
