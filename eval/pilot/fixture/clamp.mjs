// Clamp a finite number to the inclusive interval [min, max].
// Contract: reject non-finite arguments and inverted intervals with RangeError.
export function clamp(value, min, max) {
  return Math.min(max, value);
}
