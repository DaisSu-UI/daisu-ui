import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createSvgPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useThemeColor } from '../themeColor.js';
import { useMemo } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { circularLoadingSvg, loadingDimension } from '../loadingModel.js';

import type { LoadingProps } from '../Loading.js';
function useLoadingController({
  type = 'circular',
  color = 'var(--cso-ui-primary)',
  size = 28,
  text,
  label,
  children,
  direction = label !== undefined ? 'horizontal' : 'vertical',
  className = '',
  spinnerClassName = '',
  style,
}: LoadingProps) {
  const { t: localeText } = useLocale();

  color = useThemeColor(color);
  const dimension = loadingDimension(size);
  const content = children ?? text ?? label;
  const svg = useMemo(() => (type === 'circular' ? circularLoadingSvg(color) : ''), [type, color]);

  return {
    direction,
    label,
    className,
    color,
    style,
    content,
    localeText,
    type,
    spinnerClassName,
    dimension,
    svg,
  } as const;
}
export type LoadingRootState = NonNullable<ReturnType<typeof useLoadingController>>;
export type LoadingRootProps = LoadingProps & { render: (state: LoadingRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function LoadingRoot({ render, ...props }: LoadingRootProps) {
  const state = useLoadingController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const LoadingFrame = createViewPart('LoadingFrame');
export const LoadingSpinner = createViewPart('LoadingSpinner');
export const LoadingCircle = createSvgPart('LoadingCircle');
export const LoadingInner = createViewPart('LoadingInner');
export const LoadingSpoke = createViewPart('LoadingSpoke');
export const LoadingSpokeTip = createViewPart('LoadingSpokeTip');
export const LoadingDot = createViewPart('LoadingDot');
export const LoadingWaveBar = createViewPart('LoadingWaveBar');
export const LoadingWaveInner = createViewPart('LoadingWaveInner');
export const LoadingLabel = createTextPart('LoadingLabel');
export const LoadingLabelView = createViewPart('LoadingLabelView');
