import { Radio } from '../../components/ui/Radio/Radio';
import { useTheme } from '../../context/ThemeContext';

const OPTIONS = [
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
  { value: 'system', label: 'Match system' },
];

export function AppearanceSection() {
  const { preference, setPreference } = useTheme();

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-2)' }}>
      {OPTIONS.map((opt) => (
        <Radio
          key={opt.value}
          name="theme-preference"
          label={opt.label}
          checked={preference === opt.value}
          onChange={() => setPreference(opt.value)}
        />
      ))}
    </div>
  );
}
