// Must match backend/middleware/validate.js's enums exactly.

export const GENDER_OPTIONS = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

export const SEXUAL_PREF_OPTIONS = [
  { value: 'heterosexual', label: 'Heterosexual' },
  { value: 'homosexual', label: 'Homosexual' },
  { value: 'bisexual', label: 'Bisexual' },
];

export const GENDER_LABELS = Object.fromEntries(GENDER_OPTIONS.map((o) => [o.value, o.label]));
export const SEXUAL_PREF_LABELS = Object.fromEntries(SEXUAL_PREF_OPTIONS.map((o) => [o.value, o.label]));
