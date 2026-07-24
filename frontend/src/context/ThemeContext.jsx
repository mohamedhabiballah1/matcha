import { createContext, useContext, useEffect, useState, useCallback } from 'react';

const STORAGE_KEY = 'matcha-theme';

const ThemeContext = createContext(null);

const getSystemTheme = () =>
  window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';

const getStoredPreference = () => {
  const stored = localStorage.getItem(STORAGE_KEY);
  return stored === 'light' || stored === 'dark' ? stored : 'system';
};

const getInitialTheme = () => {
  const pref = getStoredPreference();
  return pref === 'system' ? getSystemTheme() : pref;
};

/**
 * Provides the resolved `theme` ('light' | 'dark'), the user's
 * `preference` ('light' | 'dark' | 'system'), `setPreference` for an
 * explicit 3-way choice (Settings' Appearance section), and `toggleTheme`
 * for the header's quick binary switch. 'system' keeps following the OS;
 * anything else is persisted to localStorage and wins from then on.
 * Sets data-theme on <html> so tokens.css can key off it - index.html
 * has a small inline script that sets the same attribute before React
 * mounts, so there is never a flash of the wrong theme.
 */
export function ThemeProvider({ children }) {
  const [preference, setPreferenceState] = useState(getStoredPreference);
  const [theme, setTheme] = useState(getInitialTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    if (preference !== 'system') return;

    const mql = window.matchMedia('(prefers-color-scheme: dark)');
    const onChange = (e) => setTheme(e.matches ? 'dark' : 'light');
    mql.addEventListener('change', onChange);
    return () => mql.removeEventListener('change', onChange);
  }, [preference]);

  const setPreference = useCallback((pref) => {
    if (pref === 'system') {
      localStorage.removeItem(STORAGE_KEY);
      setPreferenceState('system');
      setTheme(getSystemTheme());
    } else {
      localStorage.setItem(STORAGE_KEY, pref);
      setPreferenceState(pref);
      setTheme(pref);
    }
  }, []);

  const toggleTheme = useCallback(() => {
    setPreference(theme === 'dark' ? 'light' : 'dark');
  }, [theme, setPreference]);

  return (
    <ThemeContext.Provider value={{ theme, preference, setPreference, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used within a ThemeProvider');
  return ctx;
}
