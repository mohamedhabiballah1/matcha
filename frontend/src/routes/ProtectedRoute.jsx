import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Spinner } from '../components/ui/Spinner/Spinner';

/**
 * Redirects to /login when there's no authenticated user, preserving
 * the attempted URL so the user lands back where they meant to go
 * (DESIGN.md §11.3). Also enforces the profile-completion guard: a
 * verified user who hasn't finished profile setup is sent to
 * /profile/edit instead (the subject requires completing the profile
 * after login).
 */
export function ProtectedRoute({ children }) {
  const { user, loading, isProfileComplete } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-8)' }}>
        <Spinner size={28} />
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (!isProfileComplete && location.pathname !== '/profile/edit') {
    return <Navigate to="/profile/edit" replace />;
  }

  return children;
}
