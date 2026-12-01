import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart } from './parts.js';
import { useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import type { ResizeProps, ResizeRect } from '../Resize.js';
function useResizeController({
  children,
  className = '',
  containerClassName = '',
  onResize,
}: ResizeProps) {
  const previous = useRef<ResizeRect | null>(null);
  const handleLayout = (event: { detail: ResizeRect }) => {
    'background only';
    const { width, height, top, right, bottom, left } = event.detail;
    if (![width, height, top, right, bottom, left].every(Number.isFinite)) return;
    if (previous.current?.width === width && previous.current.height === height) return;
    const rect = { width, height, top, right, bottom, left };
    previous.current = rect;
    onResize?.(rect);
  };

  return { className, containerClassName, handleLayout, children } as const;
}
export type ResizeRootState = NonNullable<ReturnType<typeof useResizeController>>;
export type ResizeRootProps = ResizeProps & { render: (state: ResizeRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function ResizeRoot({ render, ...props }: ResizeRootProps) {
  const state = useResizeController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const ResizeFrame = createViewPart('ResizeFrame');
export const ResizeContainer = createViewPart('ResizeContainer');
