import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createSvgPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useMemo, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { circleSvg } from '../circleModel.js';
import { useThemeColor } from '../themeColor.js';

import { progressPercentage } from '../progressModel.js';

import type { CircleProps } from '../Circle.js';
function useCircleController({
  value = 0,
  size = 120,
  color = 'var(--cso-ui-primary)',
  layerColor = '#f2f3f5',
  fill,
  speed = 50,
  text,
  strokeWidth = 18,
  strokeLinecap = 'round',
  clockwise = true,
  children,
  className = '',
  style,
}: CircleProps) {
  const { t: localeText } = useLocale();
  const themeColor = useThemeColor(typeof color === 'string' ? color : undefined, '--cso-ui-primary');
  color = typeof color === 'string' ? themeColor : color;
  const target = progressPercentage(value),
    [current, setCurrent] = useState(target),
    animated = useRef(target);
  const diameter = Number.isFinite(size) ? Math.max(0, size) : 120;
  useEffect(() => {
    const from = animated.current,
      rate = Number.isFinite(speed) ? speed : 50;
    if (rate <= 0 || rate > 1000 || from === target) {
      animated.current = target;
      setCurrent(target);
      return;
    }
    const started = Date.now(),
      duration = (Math.abs(target - from) / rate) * 1000;
    let cancelled = false,
      timer: ReturnType<typeof setTimeout> | undefined;
    const frame = () => {
      if (cancelled) return;
      const fraction = Math.min(1, (Date.now() - started) / duration);
      const next = from + (target - from) * fraction;
      animated.current = next;
      setCurrent(next);
      if (fraction < 1) timer = setTimeout(frame, 16);
    };
    timer = setTimeout(frame, 16);
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [target, speed]);
  const colorKey = JSON.stringify(color);
  const svg = useMemo(
    () =>
      circleSvg({
        value: current,
        size: diameter,
        color,
        layerColor,
        fill,
        strokeWidth,
        strokeLinecap,
        clockwise,
      }),
    [current, diameter, colorKey, layerColor, fill, strokeWidth, strokeLinecap, clockwise],
  );

  return { className, diameter, style, text, localeText, target, svg, color, children } as const;
}
export type CircleRootState = NonNullable<ReturnType<typeof useCircleController>>;
export type CircleRootProps = CircleProps & { render: (state: CircleRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function CircleRoot({ render, ...props }: CircleRootProps) {
  const state = useCircleController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const CircleFrame = createViewPart('CircleFrame');
export const CircleSvg = createSvgPart('CircleSvg');
export const CircleContent = createViewPart('CircleContent');
export const CircleText = createTextPart('CircleText');
