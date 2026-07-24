const UNITS = [
  ['year', 31557600000],
  ['month', 2629800000],
  ['day', 86400000],
  ['hour', 3600000],
  ['minute', 60000],
];

/**
 * "Online now" or "Last seen 3 hours ago" - CLAUDE.md §3.5: show online
 * status, or the last-connection date/time if offline.
 */
export function formatLastSeen(isOnline, lastSeen) {
  if (isOnline) return 'Online now';
  if (!lastSeen) return 'Offline';

  const diff = Date.now() - new Date(lastSeen).getTime();
  if (diff < 60000) return 'Last seen just now';

  for (const [unit, ms] of UNITS) {
    const value = Math.floor(diff / ms);
    if (value >= 1) {
      return `Last seen ${value} ${unit}${value === 1 ? '' : 's'} ago`;
    }
  }
  return 'Last seen just now';
}

/** Generic "3 hours ago" / "just now", no "Last seen" prefix. */
export function formatRelativeTime(date) {
  if (!date) return '';
  const diff = Date.now() - new Date(date).getTime();
  if (diff < 60000) return 'Just now';

  for (const [unit, ms] of UNITS) {
    const value = Math.floor(diff / ms);
    if (value >= 1) {
      return `${value} ${unit}${value === 1 ? '' : 's'} ago`;
    }
  }
  return 'Just now';
}

export function calculateAge(birthDate) {
  if (!birthDate) return null;
  return Math.floor((Date.now() - new Date(birthDate)) / 31557600000);
}
