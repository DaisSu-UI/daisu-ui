import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';

import { progressPercentage, progressSegments, progressStops } from '../progressModel.js';

import type { ReactNode } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { ProgressProps } from '../Progress.js';
function useProgressController({
  percentage = 0,
  hideText = false,
  color,
  status,
  duration = 30,
  percentPosition,
  className = '',
  style,
}: ProgressProps) {
  const { t: localeText } = useLocale();
  const target = progressPercentage(percentage),
    milliseconds = Number.isFinite(duration) ? Math.max(0, duration) : 30;
  const [bar, setBar] = useState<{ value: number; duration: number; color?: string }>({
    value: 0,
    duration: 0,
  });
  const [labelWidth, setLabelWidth] = useState(36);
  const motion = useRef({ from: 0, to: 0, started: 0, duration: 0 });
  const stops = progressStops(color),
    stopsKey = JSON.stringify(stops);
  useEffect(() => {
    const previous = motion.current,
      elapsed = Date.now() - previous.started;
    const current =
      previous.duration > 0
        ? previous.from +
          (previous.to - previous.from) * Math.min(1, Math.max(0, elapsed / previous.duration))
        : previous.to;
    const segments = progressSegments(current, target, stops);
    let timer: ReturnType<typeof setTimeout> | undefined,
      cancelled = false,
      from = current;
    setBar((old) => ({ ...old, value: current, duration: 0 }));
    motion.current = { from: current, to: current, started: Date.now(), duration: 0 };
    const advance = (index: number) => {
      if (cancelled) return;
      const segment = segments[index];
      if (!segment) return;
      const time = Math.abs(segment.value - from) * milliseconds;
      motion.current = { from, to: segment.value, started: Date.now(), duration: time };
      setBar({ value: segment.value, duration: time, color: segment.color });
      from = segment.value;
      if (index + 1 < segments.length) timer = setTimeout(() => advance(index + 1), time);
    };
    timer = setTimeout(() => advance(0), 32);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [target, milliseconds, stopsKey]);
  const inner = percentPosition?.type === 'inner',
    align = percentPosition?.align ?? 'right';
  const icon =
    status === 'success'
      ? 'check-circle-fill'
      : status === 'danger'
        ? 'close-circle-fill'
        : 'exclamation-circle-fill';
  const statusColor = status ? `var(--cso-ui-${status})` : 'var(--cso-ui-primary)';
  const iconColors =
    status === 'success'
      ? ['#12b886', '#20c997']
      : status === 'warning'
        ? ['#f57f00', '#ffa94d']
        : ['#f14646', '#ff6b6b'];
  return {
    hideText,
    status,
    inner,
    icon,
    color,
    iconColors,
    setLabelWidth,
    target,
    className,
    style,
    localeText,
    align,
    bar,
    statusColor,
    labelWidth,
  } as const;
}
export type ProgressRootState = NonNullable<ReturnType<typeof useProgressController>>;
export type ProgressRootProps = ProgressProps & { render: (state: ProgressRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function ProgressRoot({ render, ...props }: ProgressRootProps) {
  const state = useProgressController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const ProgressIcon = createViewPart('ProgressIcon');
export const ProgressLabel = createTextPart('ProgressLabel');
export const ProgressFrame = createViewPart('ProgressFrame');
export const ProgressTrack = createViewPart('ProgressTrack');
export const ProgressFill = createViewPart('ProgressFill');
