import { forwardRef, useId } from 'react';
import './RangeSlider.css';

/**
 * Dual-thumb range for age/fame filters. Two overlapping native
 * <input type="range"> elements (keyboard accessible for free) over one
 * track, with the span between the thumbs filled in accent. Controlled:
 * value is a [low, high] pair; each thumb clamps against the other.
 */
export const RangeSlider = forwardRef(function RangeSlider(
  {
    label,
    min = 0,
    max = 100,
    step = 1,
    value = [min, max],
    onChange,
    formatValue = (v) => String(v),
    disabled = false,
    id,
    className = '',
    ...rest
  },
  ref
) {
  const generatedId = useId();
  const sliderId = id || generatedId;
  const [low, high] = value;

  const pct = (v) => ((v - min) / (max - min)) * 100;

  const setLow = (raw) => {
    const v = Math.min(Number(raw), high - step);
    onChange([v, high]);
  };

  const setHigh = (raw) => {
    const v = Math.max(Number(raw), low + step);
    onChange([low, v]);
  };

  return (
    <div
      ref={ref}
      className={[
        'matcha-range',
        disabled ? 'matcha-range--disabled' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...rest}
    >
      {label && (
        <div className="matcha-range__header">
          <span id={`${sliderId}-label`} className="matcha-range__label">
            {label}
          </span>
          <span className="matcha-range__values">
            {formatValue(low)} – {formatValue(high)}
          </span>
        </div>
      )}

      <div className="matcha-range__track-area">
        <div className="matcha-range__track" aria-hidden="true">
          <div
            className="matcha-range__fill"
            style={{ left: `${pct(low)}%`, width: `${pct(high) - pct(low)}%` }}
          />
        </div>

        <input
          type="range"
          className="matcha-range__thumb"
          min={min}
          max={max}
          step={step}
          value={low}
          disabled={disabled}
          onChange={(e) => setLow(e.target.value)}
          aria-labelledby={label ? `${sliderId}-label` : undefined}
          aria-label={label ? undefined : 'Minimum value'}
          aria-valuetext={formatValue(low)}
        />
        <input
          type="range"
          className="matcha-range__thumb"
          min={min}
          max={max}
          step={step}
          value={high}
          disabled={disabled}
          onChange={(e) => setHigh(e.target.value)}
          aria-labelledby={label ? `${sliderId}-label` : undefined}
          aria-label={label ? undefined : 'Maximum value'}
          aria-valuetext={formatValue(high)}
        />
      </div>
    </div>
  );
});
