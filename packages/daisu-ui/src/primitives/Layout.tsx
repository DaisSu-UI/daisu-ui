import { createViewPart } from './parts.js';
import { createContext, useContext } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { PartStateProvider, controllerPartState } from './state.js';
export const GutterContext = createContext(0);
import type { RowProps, ColProps } from '../Layout.js';
function useRowController({
  gutter = 0,
  justify = 'start',
  align = 'top',
  className = '',
  children,
}: RowProps) {
  const spacing = Number.isFinite(gutter) ? Math.max(0, gutter) : 0;
  return { spacing, className, justify, align, children } as const;
}
export type RowRootState = NonNullable<ReturnType<typeof useRowController>>;
export type RowRootProps = RowProps & { render: (state: RowRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function RowRoot({ render, ...props }: RowRootProps) {
  const state = useRowController(props);
  return state == null ? null : (
    <GutterContext.Provider value={state.spacing}>
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </GutterContext.Provider>
  );
}

function useColController({ span = 24, offset = 0, className = '', children }: ColProps) {
  const gutter = useContext(GutterContext);
  const columns = (value: number, fallback: number) =>
    Number.isFinite(value) ? Math.max(0, Math.min(24, value)) : fallback;
  return { className, columns, span, offset, gutter, children } as const;
}
export type ColRootState = NonNullable<ReturnType<typeof useColController>>;
export type ColRootProps = ColProps & { render: (state: ColRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function ColRoot({ render, ...props }: ColRootProps) {
  const state = useColController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const RowFrame = createViewPart('RowFrame');
export const ColFrame = createViewPart('ColFrame');
