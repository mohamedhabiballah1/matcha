import { Button } from '../../components/ui/Button/Button';
import { useAuth } from '../../context/AuthContext';

export function AccountSection() {
  const { user, logout } = useAuth();

  return (
    <div>
      <div style={{ marginBottom: 'var(--space-4)' }}>
        <div style={{ fontSize: 'var(--fs-xs)', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em', marginBottom: '2px' }}>
          Email
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-3)' }}>
          <span>{user.email}</span>
          <Button to="/profile/edit" variant="ghost" size="sm">
            Edit
          </Button>
        </div>
      </div>

      <Button variant="secondary" onClick={logout}>
        Log out
      </Button>
    </div>
  );
}
