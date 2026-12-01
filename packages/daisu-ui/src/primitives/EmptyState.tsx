import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';

import type { ReactNode } from '@lynx-js/react';
import type { EmptyStateProps } from '../EmptyState.js';
function useEmptyStateController({ title, description, actionLabel, onAction }: EmptyStateProps) {
  const { t: localeText } = useLocale();
  title ??= localeText('common.empty');

  return { title, description, actionLabel, onAction } as const;
}
export type EmptyStateRootState = NonNullable<ReturnType<typeof useEmptyStateController>>;
export type EmptyStateRootProps = EmptyStateProps & {
  render: (state: EmptyStateRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function EmptyStateRoot({ render, ...props }: EmptyStateRootProps) {
  const state = useEmptyStateController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const EmptyStateFrame = createViewPart('EmptyStateFrame');
export const EmptyMark = createViewPart('EmptyMark');
export const EmptyMarkLine = createViewPart('EmptyMarkLine');
export const EmptyTitle = createTextPart('EmptyTitle');
export const EmptyDescription = createTextPart('EmptyDescription');
export const EmptyAction = createViewPart('EmptyAction');
