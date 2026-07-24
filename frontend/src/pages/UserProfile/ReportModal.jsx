import { useState } from 'react';
import { Modal } from '../../components/ui/Modal/Modal';
import { TextArea } from '../../components/ui/TextArea/TextArea';
import { Button } from '../../components/ui/Button/Button';
import { FormErrorList } from '../../components/ui/FormErrorList/FormErrorList';

export function ReportModal({ open, onClose, onSubmit }) {
  const [reason, setReason] = useState('');
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!reason.trim()) {
      setError('Please describe the issue.');
      return;
    }
    setError(null);
    setSubmitting(true);
    try {
      await onSubmit(reason.trim());
      setReason('');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title="Report this profile">
      <form onSubmit={handleSubmit} noValidate>
        <p style={{ marginBottom: 'var(--space-4)', color: 'var(--text-muted)' }}>
          Tell us what's wrong. This helps keep Matcha safe.
        </p>
        {error && <FormErrorList errors={[error]} />}
        <TextArea
          placeholder="Reason for reporting…"
          value={reason}
          onChange={(e) => setReason(e.target.value)}
          rows={3}
        />
        <div style={{ display: 'flex', gap: 'var(--space-2)', justifyContent: 'flex-end', marginTop: 'var(--space-4)' }}>
          <Button type="button" variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button type="submit" variant="danger" loading={submitting}>
            Report
          </Button>
        </div>
      </form>
    </Modal>
  );
}
