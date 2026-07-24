import { useState } from 'react';
import { useNavigate, useLocation, Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout';
import { Input } from '../components/ui/Input/Input';
import { Button } from '../components/ui/Button/Button';
import { FormErrorList } from '../components/ui/FormErrorList/FormErrorList';
import { useAuth } from '../context/AuthContext';

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errors, setErrors] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setErrors(['Username and password are required.']);
      return;
    }

    setErrors(null);
    setSubmitting(true);
    try {
      await login(username.trim(), password);
      const redirectTo = location.state?.from?.pathname || '/browse';
      navigate(redirectTo, { replace: true });
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout
      title="Log in"
      footer={
        <>
          New here? <Link to="/register">Create an account</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormErrorList errors={errors} />

        <div style={{ marginBottom: 'var(--space-4)' }}>
          <Input
            label="Username"
            name="username"
            autoComplete="username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
          />
        </div>

        <div style={{ marginBottom: 'var(--space-5)' }}>
          <Input
            label="Password"
            type="password"
            name="password"
            autoComplete="current-password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />
        </div>

        <Button type="submit" fullWidth loading={submitting}>
          Log in
        </Button>

        <div style={{ textAlign: 'center', marginTop: 'var(--space-4)' }}>
          <Link to="/forgot-password" style={{ fontSize: 'var(--fs-sm)', color: 'var(--text-muted)' }}>
            Forgot your password?
          </Link>
        </div>
      </form>
    </AuthLayout>
  );
}
