import { useState } from 'react';
import { Input } from '../../components/ui/Input/Input';
import { TextArea } from '../../components/ui/TextArea/TextArea';
import { Select } from '../../components/ui/Select/Select';
import { Button } from '../../components/ui/Button/Button';
import { FormErrorList } from '../../components/ui/FormErrorList/FormErrorList';
import { isValidEmail, isValidName } from '../../utils/validation';
import { GENDER_OPTIONS, SEXUAL_PREF_OPTIONS } from '../../constants/profileOptions';

export function BasicInfoSection({ user, onSave }) {
  const [form, setForm] = useState({
    first_name: user.first_name || '',
    last_name: user.last_name || '',
    email: user.email || '',
    gender: user.gender || '',
    sexual_pref: user.sexual_pref || '',
    bio: user.bio || '',
  });
  const [fieldErrors, setFieldErrors] = useState({});
  const [errors, setErrors] = useState(null);
  const [saving, setSaving] = useState(false);

  const setField = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);

    const next = {};
    if (!isValidName(form.first_name)) next.first_name = 'Enter a valid first name.';
    if (!isValidName(form.last_name)) next.last_name = 'Enter a valid last name.';
    if (!isValidEmail(form.email)) next.email = 'Enter a valid email address.';
    if (form.bio.length > 500) next.bio = 'Bio must be 500 characters or less.';
    setFieldErrors(next);
    if (Object.keys(next).length > 0) return;

    setSaving(true);
    try {
      await onSave(form);
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormErrorList errors={errors} />

      <div className="matcha-profile-edit__row">
        <Input label="First name" value={form.first_name} onChange={setField('first_name')} error={fieldErrors.first_name} required />
        <Input label="Last name" value={form.last_name} onChange={setField('last_name')} error={fieldErrors.last_name} required />
      </div>

      <Input label="Email" type="email" value={form.email} onChange={setField('email')} error={fieldErrors.email} required />

      <div className="matcha-profile-edit__row">
        <Select
          label="Gender"
          placeholder="Choose…"
          options={GENDER_OPTIONS}
          value={form.gender}
          onChange={setField('gender')}
          required
        />
        <Select
          label="Sexual preference"
          placeholder="Choose…"
          options={SEXUAL_PREF_OPTIONS}
          value={form.sexual_pref}
          onChange={setField('sexual_pref')}
        />
      </div>

      <TextArea
        label="Biography"
        placeholder="Tell people who you are…"
        value={form.bio}
        onChange={setField('bio')}
        error={fieldErrors.bio}
        maxLength={500}
        rows={4}
      />

      <Button type="submit" loading={saving}>
        Save profile
      </Button>
    </form>
  );
}
