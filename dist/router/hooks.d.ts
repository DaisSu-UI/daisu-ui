import type { ReactNode } from '@lynx-js/react';
import type { AnyRoute, AnyRouteMatch } from '@tanstack/react-router';
import type { Router, RouterSnapshot } from './core.js';
export declare const MatchContext: import("react").Context<readonly AnyRouteMatch[]>;
export declare const RouteContext: import("react").Context<unknown>;
export declare function RouterProvider<R, TTree extends AnyRoute>({ router, children }: {
    router: Router<R, TTree>;
    children?: ReactNode;
}): import("@lynx-js/react").JSX.Element;
export declare function useRouter<R = unknown, TTree extends AnyRoute = AnyRoute>(): Router<R, TTree>;
export declare function useRouterSnapshot<R, TTree extends AnyRoute = AnyRoute>(router: Router<R, TTree>): RouterSnapshot<R>;
/** Kept-alive pages receive their own route, even while a different page is on top. */
export declare function useRoute<R = unknown>(): R;
/** Each keepalive scene owns its match data; covered pages never read top-page params. */
export declare function useRouteMatch(): AnyRouteMatch;
/** Render the leaf component registered on the TanStack route tree. */
export declare function RouteScreen(): import("@lynx-js/react").JSX.Element | null;
