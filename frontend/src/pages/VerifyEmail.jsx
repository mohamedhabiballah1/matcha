import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { AuthLayout } from '../components/layout/AuthLayout/AuthLayout';
import { Button } from '../components/ui/Button/Button';
import { Spinner } from '../components/ui/Spinner/Spinner';
import { authAPI } from '../api/auth';

export default function VerifyEmail() {
  const { token } = useParams();
  const [status, setStatus] = useState('loading'); // 'loading' | 'success' | 'error'
  const [message, setMessage] = useState('');

  useEffect(() => {
    let cancelled = false;

    authAPI
      .verifyEmail(token)
      .then((data) => {
        if (cancelled) return;
        setStatus('success');
        setMessage(data.message || 'Email verified successfully.');
      })
      .catch((err) => {
        if (cancelled) return;
        setStatus('error');
        setMessage(err.message || 'Invalid or expired verification link.');
      });

    return () => {
      cancelled = true;
    };
  }, [token]);

  if (status === 'loading') {
    return (
      <AuthLayout title="Verifying your email">
        <div style={{ display: 'flex', justifyContent: 'center', padding: 'var(--space-5) 0' }}>
          <Spinner size={28} />
        </div>
      </AuthLayout>
    );
  }

  return (
    <AuthLayout title={status === 'success' ? 'Email verified' : 'Verification failed'}>
      <p style={{ textAlign: 'center', color: 'var(--text-muted)', marginBottom: 'var(--space-5)' }}>
        {message}
      </p>
      <Button to="/login" fullWidth>
        Go to log in
      </Button>
    </AuthLayout>
  );
}
