import { useState, useEffect } from 'react';
import { RangeSlider } from '../ui/RangeSlider/RangeSlider';
import { Input } from '../ui/Input/Input';
import { TagInput } from '../ui/TagInput/TagInput';
import { Select } from '../ui/Select/Select';
import { Button } from '../ui/Button/Button';
import { profileAPI } from '../../api/profile';
import { useDebouncedValue } from '../../hooks/useDebouncedValue';
import './CommonMatchFilters.css';

/**
 * The filter fields Browse and Search share (sort/age/fame/location/
 * tags) - both hit the same underlying matching engine. Search renders
 * this plus its own extra fields (gender, orientation, bio, online,
 * has-picture) and a single combined reset button, so this one's
 * internal reset is optional.
 *
 * Presentational: rendered either inline in a sidebar (>=md) or inside
 * a Modal bottom sheet (<md) by the page - it doesn't know which. Every
 * change updates the parent's filter state directly (which the page
 * then debounces before refetching), so dragging a range slider feels
 * instant without firing a request per pixel.
 */
export function CommonMatchFilters({ filters, onChange, sortOptions, onReset, showReset = true }) {
  const [tagQuery, setTagQuery] = useState('');
  const [tagSuggestions, setTagSuggestions] = useState([]);
  const debouncedTagQuery = useDebouncedValue(tagQuery, 300);

  useEffect(() => {
    if (debouncedTagQuery.trim().length < 2) {
      setTagSuggestions([]);
      return;
    }
    let cancelled = false;
    profileAPI
      .searchTags(debouncedTagQuery.trim())
      .then((data) => {
        if (!cancelled) setTagSuggestions((data.tags || []).map((t) => t.name));
      })
      .catch(() => {
        if (!cancelled) setTagSuggestions([]);
      });
    return () => {
      cancelled = true;
    };
  }, [debouncedTagQuery]);

  return (
    <div className="matcha-common-filters">
      <Select
        label="Sort by"
        options={sortOptions}
        value={filters.sortBy}
        onChange={(e) => onChange({ sortBy: e.target.value })}
      />

      <RangeSlider
        label="Age"
        min={18}
        max={100}
        value={[filters.ageMin, filters.ageMax]}
        onChange={([ageMin, ageMax]) => onChange({ ageMin, ageMax })}
        formatValue={(v) => `${v}`}
      />

      <RangeSlider
        label="Fame rating"
        min={0}
        max={100}
        value={[filters.fameMin, filters.fameMax]}
        onChange={([fameMin, fameMax]) => onChange({ fameMin, fameMax })}
        formatValue={(v) => `${v}`}
      />

      <Input
        label="Location"
        placeholder="City"
        value={filters.location}
        onChange={(e) => onChange({ location: e.target.value })}
      />

      <TagInput
        label="Tags"
        value={filters.tags}
        onChange={(tags) => onChange({ tags })}
        onInputChange={setTagQuery}
        suggestions={tagSuggestions}
        maxTags={5}
      />

      {showReset && (
        <Button variant="ghost" size="sm" onClick={onReset} fullWidth>
          Reset filters
        </Button>
      )}
    </div>
  );
}
