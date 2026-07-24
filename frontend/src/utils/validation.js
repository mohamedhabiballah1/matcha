// Mirrors backend/middleware/validate.js exactly (DESIGN.md §11.6: rules
// must match). Client-side validation here is for instant UX feedback
// only - the backend re-validates everything and is authoritative.

export const isValidEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value);

export const isValidUsername = (value) => /^[a-zA-Z0-9_]{3,50}$/.test(value);

export const isValidPassword = (value) =>
  value.length >= 8 && /[A-Z]/.test(value) && /[a-z]/.test(value) && /[0-9]/.test(value);

export const isValidName = (value) => /^[a-zA-ZÀ-ÿ\s'-]{1,100}$/.test(value);
