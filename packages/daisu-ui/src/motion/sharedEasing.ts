/** Normalized curves keep progress inside the card bounds, without overshoot. */
export type SharedTransitionEasing = 'linear' | 'easeIn' | 'easeOut' | 'easeInOut'
  | readonly [number, number, number, number];
export type SharedTransitionEasingConfig = SharedTransitionEasing | {
  enter?: SharedTransitionEasing;
  leave?: SharedTransitionEasing;
};

const defaults = {
  enter: [0.22, 1, 0.36, 1],
  leave: [0.32, 0, 0.2, 1],
} as const;

/** Runtime callers may supply JSON; reject malformed curves before passing them to Motion. */
export function resolveSharedEasing(input: unknown, phase: 'enter' | 'leave'): SharedTransitionEasing {
  const value = input && typeof input === 'object' && !Array.isArray(input)
    ? (input as Record<string, unknown>)[phase] : input;
  if (value === 'linear' || value === 'easeIn' || value === 'easeOut' || value === 'easeInOut') return value;
  if (Array.isArray(value) && value.length === 4
    && value.every(point => typeof point === 'number' && Number.isFinite(point) && point >= 0 && point <= 1))
    return [value[0], value[1], value[2], value[3]];
  return defaults[phase];
}
