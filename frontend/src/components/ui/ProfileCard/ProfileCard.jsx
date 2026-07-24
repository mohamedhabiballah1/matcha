import { forwardRef, useState } from 'react';
import './ProfileCard.css';

/**
 * Grid card for browse/search results.
 *
 * @param {object} profile - shape matching the backend's browse/search
 *   rows: { username, first_name, last_name, birth_date, city, distance,
 *   fame_rating, is_online, profile_picture, shared_tags? }
 * @param {string[]} tags - tag names to render as chips (max 3 shown).
 * @param {() => void} onClick
 *
 * Whole card is one button (keyboard focusable); hover gives a lift and
 * a subtle tilt. Image is 4/5 with a fixed aspect ratio so the grid
 * never shifts while pictures load.
 */
export const ProfileCard = forwardRef(function ProfileCard(
  { profile, tags = [], onClick, className = '', ...rest },
  ref
) {
  const {
    username,
    first_name,
    birth_date,
    city,
    distance,
    fame_rating,
    is_online,
    profile_picture,
    shared_tags,
  } = profile;
  const sharedTagCount = Number(shared_tags) || 0;
  const [imageFailed, setImageFailed] = useState(false);

  const age = birth_date
    ? Math.floor((Date.now() - new Date(birth_date)) / 31557600000)
    : null;

  const shownTags = tags.slice(0, 3);
  const extraTags = tags.length - shownTags.length;

  return (
    <button
      ref={ref}
      type="button"
      onClick={onClick}
      className={`matcha-profile-card ${className}`}
      aria-label={`View profile of ${first_name || username}`}
      {...rest}
    >
      <span className="matcha-profile-card__media">
        {profile_picture && !imageFailed ? (
          <img
            src={profile_picture}
            alt=""
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="matcha-profile-card__image"
          />
        ) : (
          <span className="matcha-profile-card__placeholder" aria-hidden="true">
            {(first_name || username || '?')[0].toUpperCase()}
          </span>
        )}

        <span
          className={`matcha-profile-card__status ${
            is_online ? 'matcha-profile-card__status--online' : ''
          }`}
          role="img"
          aria-label={is_online ? 'Online' : 'Offline'}
        />
      </span>

      <span className="matcha-profile-card__body">
        <span className="matcha-profile-card__name">
          {first_name || username}
          {age !== null && <span className="matcha-profile-card__age">, {age}</span>}
        </span>

        <span className="matcha-profile-card__meta">
          {city && <span>{city}</span>}
          {typeof distance === 'number' && (
            <span>{Math.round(distance)} km away</span>
          )}
          <span>Fame {fame_rating ?? 0}</span>
          {sharedTagCount > 0 && (
            <span>
              {sharedTagCount} shared tag{sharedTagCount === 1 ? '' : 's'}
            </span>
          )}
        </span>

        {shownTags.length > 0 && (
          <span className="matcha-profile-card__tags">
            {shownTags.map((tag) => (
              <span key={tag} className="matcha-profile-card__tag">
                #{tag}
              </span>
            ))}
            {extraTags > 0 && (
              <span className="matcha-profile-card__tag matcha-profile-card__tag--more">
                +{extraTags}
              </span>
            )}
          </span>
        )}
      </span>
    </button>
  );
});
