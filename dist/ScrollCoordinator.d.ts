import type { ScrollCoordinatorProps, ScrollCoordinatorRef } from '@lynx-js/lynx-ui';
export type { ScrollCoordinatorOffset, ScrollCoordinatorProps, ScrollCoordinatorRef, ScrollCoordinatorRefreshOptions, } from '@lynx-js/lynx-ui';
/** Coordinates native scrolling. On Web, the toolbar and header stay above the scrollable slot. */
export declare const ScrollCoordinator: (props: ScrollCoordinatorProps & import("react").RefAttributes<ScrollCoordinatorRef>) => React.ReactElement | null;
