import { useState, useEffect } from 'react';
import { TagInput } from '../../components/ui/TagInput/TagInput';
import { Button } from '../../components/ui/Button/Button';
import { FormErrorList } from '../../components/ui/FormErrorList/FormErrorList';
import { profileAPI } from '../../api/profile';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';

export function TagsSection({ user, onSave }) {
  const [tags, setTags] = useState(user.tags?.map((t) => t.name) || []);
  const [query, setQuery] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [errors, setErrors] = useState(null);
  const [saving, setSaving] = useState(false);
  const debouncedQuery = useDebouncedValue(query, 300);

  useEffect(() => {
    if (debouncedQuery.trim().length < 2) {
      setSuggestions([]);
      return;
    }
    let cancelled = false;
    profileAPI
      .searchTags(debouncedQuery.trim())
      .then((data) => {
        if (!cancelled) setSuggestions((data.tags || []).map((t) => t.name));
      })
      .catch(() => {
        if (!cancelled) setSuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedQuery]);

  const handleSave = async () => {
    setErrors(null);
    setSaving(true);
    try {
      await onSave(tags);
    } catch (err) {
      setErrors(err.errors?.length ? err.errors : [err.message]);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div>
      <FormErrorList errors={errors} />
      <TagInput
        label="Interests"
        value={tags}
        onChange={setTags}
        onInputChange={setQuery}
        suggestions={suggestions}
        maxTags={10}
        hint="Press Enter to add a tag. Reused across everyone's profiles, so pick recognisable ones."
      />
      <Button onClick={handleSave} loading={saving}>
        Save interests
      </Button>
    </div>
  );
}
