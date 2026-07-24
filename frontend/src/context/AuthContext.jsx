import { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { authAPI } from '../api/auth';
import { profileAPI } from '../api/profile';
import { onUnauthorized } from '../api/client';

const AuthContext = createContext(null);

// Profile completion per CLAUDE.md §3.2: gender, sexual preference, bio,
// at least one tag, at least one picture. Kept as a plain function (not
// state) so it's always derived from the current user, never stale.
function isProfileComplete(user) {
  if (!user) return false;
  return Boolean(
    user.gender &&
      user.sexual_pref &&
      user.bio &&
      user.tags?.length > 0 &&
      user.pictures?.length > 0
  );
}

/**
 * user/loading/login/logout/register/refresh, per DESIGN.md §11.3.
 * Bootstraps the session once on mount via GET /api/profile (the full
 * profile, not the minimal /api/auth/profile - it carries gender/bio/
 * tags/pictures, which ProtectedRoute needs for the profile-complete
 * redirect). A 401 during that bootstrap is normal for a logged-out
 * visitor and just means "no session"; it must NOT trigger the global
 * unauthorized redirect below (that's reserved for a session expiring
 * mid-use), so we track "were we logged in" in a ref and only redirect
 * when that flips true -> 401.
 */
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const location = useLocation();
  const userRef = useRef(null);
  userRef.current = user;

  const refresh = useCallback(async () => {
    try {
      const profile = await profileAPI.getProfile();
      setUser(profile);
      return profile;
    } catch {
      setUser(null);
      return null;
    }
  }, []);

  useEffect(() => {
    refresh().finally(() => setLoading(false));
    // Only ever run once on mount - refresh() is stable (useCallback, no deps).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    return onUnauthorized(() => {
      if (userRef.current) {
        setUser(null);
        navigate('/login', { state: { from: location }, replace: true });
      }
    });
  }, [navigate, location]);

  const login = useCallback(
    async (username, password) => {
      await authAPI.login({ username, password });
      await refresh();
    },
    [refresh]
  );

  // Registration does not log the user in - email verification is
  // required first (CLAUDE.md §3.1).
  const register = useCallback((data) => authAPI.register(data), []);

  const logout = useCallback(async () => {
    try {
      await authAPI.logout();
    } finally {
      setUser(null);
      navigate('/login');
    }
  }, [navigate]);

  const value = {
    user,
    loading,
    isProfileComplete: isProfileComplete(user),
    login,
    register,
    logout,
    refresh,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider');
  return ctx;
}
