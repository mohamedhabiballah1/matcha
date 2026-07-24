import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout';
import { Input } from '../components/ui/Input/Input';
import { Button } from '../components/ui/Button/Button';
import { FormErrorList } from '../components/ui/FormErrorList/FormErrorList';
import { authAPI } from '../api/auth';
import { isValidEmail } from '../utils/validation';

export default function ForgotPassword() {
  const [email, setEmail] = useState('');
  const [fieldError, setFieldError] = useState(null);
  const [errors, setErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);

    if (!isValidEmail(email)) {
      setFieldError('Enter a valid email address.');
      return;
    }
    setFieldError(null);

    setSubmitting(true);
    try {
      // Backend always responds the same way whether or not the email
      // exists, so it can't tell an attacker which emails are registered.
      // The UI mirrors that: same confirmation regardless of outcome.
      await authAPI.forgotPassword(email);
      setDone(true);
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSubmitting(false);
    }
  };

  if (done) {
    return (
      <AuthLayout title="Check your email">
        <p style={{ textAlign: 'center', color: 'var(--text-muted)' }}>
          If an account exists for <strong>{email}</strong>, we've sent a link to reset
          your password.
        </p>
        <div style={{ marginTop: 'var(--space-5)' }}>
          <Button to="/login" fullWidth variant="secondary">
            Back to log in
          </Button>
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout
      title="Forgot your password?"
      subtitle="Enter your email and we'll send you a reset link."
      footer={<Link to="/login">Back to log in</Link>}
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormErrorList errors={errors} />

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          error={fieldError}
          required
        />

        <div style={{ marginTop: 'var(--space-4)' }}>
          <Button type="submit" fullWidth loading={submitting}>
            Send reset link
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
