import { useConfigProvider } from './configContext.js';
export type ButtonEffect = 'default' | 'glass';
export type ButtonGlassOptions = {
  /** Blur strength in CSS px; defaults to 16. */
  blurRadius?: number;
  /** Native glass material, when available. Defaults to regular. */
  style?: 'regular' | 'clear';
  /** Native glass touch highlighting. Off by default; does not disable control taps. */
  interactive?: boolean;
  /** Android backdrop capture. Keep true for moving backgrounds; false stops automatic sampling. */
  autoUpdate?: boolean;
  /** Omitted colors follow the current theme. */
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
};

export type GlassEffectProps = {
  effect?: ButtonEffect;
  glass?: ButtonGlassOptions;
};

/** Resolve explicit and scoped options without changing ordinary Button defaults. */
export function useButtonEffect(effect?: ButtonEffect, fallback: ButtonEffect = 'default'): ButtonEffect {
  const config = useConfigProvider();
  return effect ?? config.button.effect ?? fallback;
}
