import { useState } from 'react';
import { Link } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout';
import { Input } from '../components/ui/Input/Input';
import { Button } from '../components/ui/Button/Button';
import { FormErrorList } from '../components/ui/FormErrorList/FormErrorList';
import { useAuth } from '../context/AuthContext';
import { isValidEmail, isValidUsername, isValidPassword, isValidName } from '../utils/validation';
import './Register.css';

const initialForm = { email: '', username: '', first_name: '', last_name: '', password: '' };

export default function Register() {
  const { register } = useAuth();
  const [form, setForm] = useState(initialForm);
  const [fieldErrors, setFieldErrors] = useState({});
  const [errors, setErrors] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [done, setDone] = useState(false);

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const validate = () => {
    const next = {};
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (!isValidUsername(form.username)) {
      next.username = '3-50 characters: letters, numbers, and underscores only.';
    }
    if (!isValidName(form.first_name)) next.first_name = 'Enter a valid first name.';
    if (!isValidName(form.last_name)) next.last_name = 'Enter a valid last name.';
    if (!isValidPassword(form.password)) {
      next.password = 'At least 8 characters, with an uppercase letter, a lowercase letter, and a number.';
    }
    setFieldErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register(form);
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
          We sent a verification link to <strong>{form.email}</strong>. Click it to
          activate your account, then come back and log in.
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
      title="Create your account"
      footer={
        <>
          Already have an account? <Link to="/login">Log in</Link>
        </>
      }
    >
      <form onSubmit={handleSubmit} noValidate>
        <FormErrorList errors={errors} />

        <div className="matcha-register__names" style={{ marginBottom: 'var(--space-1)' }}>
          <Input
            label="First name"
            autoComplete="given-name"
            value={form.first_name}
            onChange={setField('first_name')}
            error={fieldErrors.first_name}
            required
          />
          <Input
            label="Last name"
            autoComplete="family-name"
            value={form.last_name}
            onChange={setField('last_name')}
            error={fieldErrors.last_name}
            required
          />
        </div>

        <Input
          label="Email"
          type="email"
          autoComplete="email"
          value={form.email}
          onChange={setField('email')}
          error={fieldErrors.email}
          required
        />

        <Input
          label="Username"
          autoComplete="username"
          value={form.username}
          onChange={setField('username')}
          error={fieldErrors.username}
          required
        />

        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          value={form.password}
          onChange={setField('password')}
          error={fieldErrors.password}
          hint="At least 8 characters, with uppercase, lowercase, and a number."
          required
        />

        <div style={{ marginTop: 'var(--space-3)' }}>
          <Button type="submit" fullWidth loading={submitting}>
            Create account
          </Button>
        </div>
      </form>
    </AuthLayout>
  );
}
