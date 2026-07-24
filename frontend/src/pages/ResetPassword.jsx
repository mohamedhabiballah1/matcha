import { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout';
import { Input } from '../components/ui/Input/Input';
import { Button } from '../components/ui/Button/Button';
import { FormErrorList } from '../components/ui/FormErrorList/FormErrorList';
import { authAPI } from '../api/auth';
import { useToast } from '../context/ToastContext';
import { isValidPassword } from '../utils/validation';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const toast = useToast();

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});
  const [errors, setErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);

    const next = {};
    if (!isValidPassword(password)) {
      next.password = 'At least 8 characters, with uppercase, lowercase, and a number.';
    }
    if (confirm !== password) {
      next.confirm = "Passwords don't match.";
    }
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setSubmitting(true);
    try {
      await authAPI.resetPassword({ token, password });
      toast.show('Password reset. You can now log in.', { variant: 'success' });
      navigate('/login', { replace: true });
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <AuthLayout title="Set a new password">
      <form onSubmit={handleSubmit} noValidate>
        <FormErrorList errors={errors} />

        <Input
          label="New password"
          type="password"
          autoComplete="new-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          error={fieldErrors.password}
          hint="At least 8 characters, with uppercase, lowercase, and a number."
          required
        />

        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          value={confirm}
          onChange={(e) => setConfirm(e.target.value)}
          error={fieldErrors.confirm}
          required
        />

        <div style={{ marginTop: 'var(--space-4)' }}>
          <Button type="submit" fullWidth loading={submitting}>
            Reset password
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
