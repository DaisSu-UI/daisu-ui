import type { MutableRefObject, ReactNode } from '@lynx-js/react';
import type { AnyRoute } from '@tanstack/react-router';
import type { Router } from './core.js';
import { shouldFinishBack } from './swipe.js';
export type RouterViewController = {
    back(): void;
    isBusy(): boolean;
};
export type RouterViewProps<R, TTree extends AnyRoute = AnyRoute> = {
    router: Router<R, TTree>;
    renderRoute?(route: R): ReactNode;
    controllerRef?: MutableRefObject<RouterViewController | null>;
    onExit?(): void;
    canSwipeBack?(route: R): boolean;
    sceneClassName?(route: R): string;
    viewportWidth?: number;
    platform?: string;
    systemGestureInsetLeft?: number;
};
export { shouldFinishBack };
/** Retains covered pages and unmounts only entries actually removed from the stack. */
export declare function RouterView<R, TTree extends AnyRoute = AnyRoute>({ router, renderRoute, controllerRef, onExit, canSwipeBack, sceneClassName, viewportWidth, platform, systemGestureInsetLeft }: RouterViewProps<R, TTree>): import("@lynx-js/react").JSX.Element;
