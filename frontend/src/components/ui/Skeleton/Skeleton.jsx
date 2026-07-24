import './Skeleton.css';

/**
 * Loading placeholder. Size it with width/height props (or className)
 * to match the shape of the content it stands in for - skeletons should
 * mirror the final layout, never be a generic box.
 *
 * @param {'text'|'rect'|'circle'} variant
 */
export function Skeleton({
  variant = 'rect',
  width,
  height,
  className = '',
  style,
  ...rest
}) {
  return (
    <span
      className={`matcha-skeleton matcha-skeleton--${variant} ${className}`}
      style={{ width, height, ...style }}
      aria-hidden="true"
      {...rest}
    />
  );
}
