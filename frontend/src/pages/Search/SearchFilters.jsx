import { CommonMatchFilters } from '../../components/matching/CommonMatchFilters';
import { Select } from '../../components/ui/Select/Select';
import { Checkbox } from '../../components/ui/Checkbox/Checkbox';
import { Button } from '../../components/ui/Button/Button';
import './SearchFilters.css';

/**
 * Advanced search = the same matching engine as Browse (CommonMatchFilters)
 * plus gender/orientation/bio/online/has-picture, per CLAUDE.md §3.4.
 */
export function SearchFilters({ filters, onChange, options, onReset }) {
  return (
    <div>
      <CommonMatchFilters
        filters={filters}
        onChange={onChange}
        sortOptions={options.sortOptions}
        showReset={false}
      />

      <div className="matcha-search-filters__extra">
        <Select
          label="Gender"
          placeholder="Any"
          options={options.genderOptions}
          value={filters.gender}
          onChange={(e) => onChange({ gender: e.target.value })}
        />

        <Select
          label="Sexual preference"
          placeholder="Any"
          options={options.sexualPrefOptions}
          value={filters.sexualPref}
          onChange={(e) => onChange({ sexualPref: e.target.value })}
        />

        <div className="matcha-search-filters__checks">
          <Checkbox
            label="Has a bio"
            checked={filters.hasBio}
            onChange={(e) => onChange({ hasBio: e.target.checked })}
          />
          <Checkbox
            label="Online now"
            checked={filters.isOnline}
            onChange={(e) => onChange({ isOnline: e.target.checked })}
          />
          <Checkbox
            label="Has a profile picture"
            checked={filters.hasProfilePicture}
            onChange={(e) => onChange({ hasProfilePicture: e.target.checked })}
          />
        </div>

        <Button variant="ghost" size="sm" onClick={onReset} fullWidth>
          Reset filters
        </Button>
      </div>
    </div>
  );
}
