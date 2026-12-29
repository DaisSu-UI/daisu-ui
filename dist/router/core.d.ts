import './runtime.js';
import 'url-search-params-polyfill';
import type { AnyRoute, AnyRouteMatch, NavigateOptions, Router as TanStackRouter } from '@tanstack/react-router';
export type RouteQuery = Record<string, string | number | boolean | null | undefined>;
export type NavigationAction = 'push' | 'replace' | 'back' | 'reset' | 'restore';
export type NavigationResult = Promise<boolean>;
export type SceneNavigateOptions<TTree extends AnyRoute, TTo extends string | undefined, TFrom extends string = string> = NavigateOptions<TanStackRouter<TTree>, TFrom, TTo> & {
    hash?: never;
    state?: never;
    href?: never;
    reloadDocument?: never;
    mask?: never;
    hashScrollIntoView?: never;
    resetScroll?: never;
    startTransition?: never;
    viewTransition?: never;
    ignoreBlocker?: never;
    publicHref?: never;
};
export type RouterHistoryState = {
    entries: {
        key: string;
        path: string;
    }[];
};
export type RouterEntry<R> = {
    key: string;
    route: R;
    matches: readonly AnyRouteMatch[];
};
export type RouterSnapshot<R> = {
    entries: readonly RouterEntry<R>[];
    action: NavigationAction;
    direction: 'forward' | 'back' | 'none';
    revision: number;
};
export type Navigation<R> = {
    to: R;
    from: R;
    action: NavigationAction;
    source: 'app' | 'history';
};
export type NavigationGuard<R> = (navigation: Navigation<R>) => boolean | void | Promise<boolean | void>;
export type RouterOptions<R, TTree extends AnyRoute = AnyRoute> = {
    routeTree: TTree;
    initial: string;
    /** Normalize host path aliases. Matching belongs to TanStack. */
    toPath(location: string): string | null;
    fromMatch(match: AnyRouteMatch): R | null;
    stringify(route: R): string;
    initialRoutes?(route: R): R[];
    historyState?: RouterHistoryState;
};
export type Router<R, TTree extends AnyRoute = AnyRoute> = ReturnType<typeof createRouter<R, TTree>>;
export { parseRoutePath, routePath, parseRouterHistoryState } from './location.js';
/** TanStack owns route matching, validation, loading and memory history.
 * This adapter owns scene identities, keepalive and guards for every host entry point.
 * Construction is pure; load/navigation is started only on the background thread.
 */
export declare function createRouter<R, TTree extends AnyRoute = AnyRoute>(options: RouterOptions<R, TTree>): {
    /** Diagnostic/advanced TanStack access. Route changes must use the guarded facade. */
    engine: TanStackRouter<AnyRoute, "never", false, import("@tanstack/history").RouterHistory, Record<string, any>>;
    navigate: <const TTo extends string | undefined, const TFrom extends string = string>(navigation: SceneNavigateOptions<TTree, TTo, TFrom>) => Promise<boolean>;
    readonly route: R;
    readonly routes: R[];
    readonly snapshot: RouterSnapshot<R>;
    href: (route: R) => string;
    serialize(): RouterHistoryState;
    /** Wait for an openBusiness navigation, whose return value means "handled". */
    whenIdle(): Promise<boolean>;
    load(): Promise<boolean>;
    push: (location: string, replace?: boolean) => NavigationResult;
    replace(location: string): NavigationResult;
    back(): NavigationResult;
    reset(location: string): NavigationResult;
    restore(state: RouterHistoryState): NavigationResult;
    subscribe(listener: (snapshot: RouterSnapshot<R>, navigation: Navigation<R>) => void): () => void;
    beforeEach(guard: NavigationGuard<R>): () => void;
    afterEach(listener: (navigation: Navigation<R>) => void): () => void;
};
export type RouterHistoryAdapter = {
    write(state: RouterHistoryState, action: NavigationAction | 'sync'): void;
    subscribe(listener: (state: RouterHistoryState) => void): () => void;
};
export declare function connectRouterHistory<R>(router: Router<R>, adapter: RouterHistoryAdapter): () => void;
