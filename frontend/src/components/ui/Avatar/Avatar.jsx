import { forwardRef, useState } from 'react';
import './Avatar.css';

const SIZES = { sm: 32, md: 48, lg: 80, xl: 120 };

/**
 * Profile picture with initials fallback and an optional online-status
 * dot. Falls back to initials when there's no src or the image fails
 * to load.
 *
 * @param {string} src - image URL (optional).
 * @param {string} name - used for the initials fallback and alt text.
 * @param {'sm'|'md'|'lg'|'xl'} size
 * @param {boolean|undefined} online - true shows a green dot, false a
 *   grey one; leave undefined to hide the dot entirely.
 */
export const Avatar = forwardRef(function Avatar(
  { src, name = '', size = 'md', online, className = '', ...rest },
  ref
) {
  const [failed, setFailed] = useState(false);
  const px = SIZES[size] || SIZES.md;
  const initials = name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');

  const showImage = src && !failed;

  return (
    <span
      ref={ref}
      className={`matcha-avatar matcha-avatar--${size} ${className}`}
      style={{ width: px, height: px }}
      {...rest}
    >
      {showImage ? (
        <img
          src={src}
          alt={name}
          width={px}
          height={px}
          loading="lazy"
          onError={() => setFailed(true)}
          className="matcha-avatar__image"
        />
      ) : (
        <span className="matcha-avatar__initials" aria-hidden="true">
          {initials || '?'}
        </span>
      )}

      {online !== undefined && (
        <span
          className={`matcha-avatar__dot ${online ? 'matcha-avatar__dot--online' : ''}`}
          role="img"
          aria-label={online ? 'Online' : 'Offline'}
        />
      )}
    </span>
  );
});
