import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart } from './parts.js';

import type { ReactNode } from '@lynx-js/react';

import type { IndexAnchorProps } from '../IndexBar.js';
function useIndexAnchorController({ index, children, className = '', style }: IndexAnchorProps) {
  const content = children ?? index;

  return { className, style, content } as const;
}
export type IndexAnchorRootState = NonNullable<ReturnType<typeof useIndexAnchorController>>;
export type IndexAnchorRootProps = IndexAnchorProps & {
  render: (state: IndexAnchorRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function IndexAnchorRoot({ render, ...props }: IndexAnchorRootProps) {
  const state = useIndexAnchorController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const IndexAnchorFrame = createViewPart('IndexAnchorFrame');
export const IndexBarFrame = createViewPart('IndexBarFrame');
export const IndexBarSticky = createViewPart('IndexBarSticky');
export const IndexBarCurrent = createViewPart('IndexBarCurrent');
export const IndexBarRail = createViewPart('IndexBarRail');
export const IndexBarIndex = createViewPart('IndexBarIndex');

import type { IndexBarProps } from '../IndexBar.js';
function useIndexBarController<T>(props: IndexBarProps<T>) {
  const identity = JSON.stringify([
    props.listId,
    props.sections.map((section) => [section.index, section.data.length]),
    props.itemHeight,
    props.anchorHeight,
  ]);
  return { identity, props } as const;
}
export type IndexBarRootState<T> = NonNullable<ReturnType<typeof useIndexBarController<T>>>;
export type IndexBarRootProps<T> = IndexBarProps<T> & {
  render: (state: IndexBarRootState<T>) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function IndexBarRoot<T>({ render, ...props }: IndexBarRootProps<T>) {
  const state = useIndexBarController<T>(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}
