import { useState } from 'react';
import { Input } from '../ui/Input/Input';
import { Toggle } from '../ui/Toggle/Toggle';
import { Button } from '../ui/Button/Button';
import { FormErrorList } from '../ui/FormErrorList/FormErrorList';
import { useToast } from '../../context/ToastContext';

/**
 * GPS is opt-in (CLAUDE.md §3.2: "with explicit consent"). Toggling it on
 * requests the browser's geolocation permission and captures lat/lon;
 * toggling it off (or a user who never grants it) falls back to the
 * manually entered city, which is always required either way.
 */
export function LocationSection({ user, onSave }) {
  const toast = useToast();
  const [city, setCity] = useState(user.city || '');
  const [consent, setConsent] = useState(Boolean(user.location_consent));
  const [coords, setCoords] = useState(
    user.latitude && user.longitude ? { lat: user.latitude, lon: user.longitude } : null
  );
  const [locating, setLocating] = useState(false);
  const [cityError, setCityError] = useState(null);
  const [errors, setErrors] = useState(null);
  const [saving, setSaving] = useState(false);

  const handleConsentToggle = (e) => {
    const checked = e.target.checked;
    setConsent(checked);
    if (!checked) {
      setCoords(null);
      return;
    }
    if (!navigator.geolocation) {
      toast.show('Your browser does not support location sharing.', { variant: 'error' });
      setConsent(false);
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        setCoords({ lat: position.coords.latitude, lon: position.coords.longitude });
        setLocating(false);
      },
      () => {
        toast.show('Could not get your location. You can still enter your city manually.', { variant: 'error' });
        setConsent(false);
        setLocating(false);
      },
      { enableHighAccuracy: false, timeout: 10000 }
    );
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors(null);

    if (!city.trim()) {
      setCityError('City is required.');
      return;
    }
    setCityError(null);

    setSaving(true);
    try {
      await onSave({
        city: city.trim(),
        locationConsent: consent,
        latitude: consent ? coords?.lat : null,
        longitude: consent ? coords?.lon : null,
      });
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormErrorList errors={errors} />

      <Input
        label="City"
        value={city}
        onChange={(e) => setCity(e.target.value)}
        error={cityError}
        hint="Used to show distance and prioritise nearby matches."
        required
      />

      <div style={{ marginBlock: 'var(--space-4)' }}>
        <Toggle
          label={locating ? 'Getting your location…' : 'Share my precise location (GPS)'}
          checked={consent}
          onChange={handleConsentToggle}
          disabled={locating}
        />
      </div>

      <Button type="submit" loading={saving}>
        Save location
      </Button>
    </form>
  );
}
