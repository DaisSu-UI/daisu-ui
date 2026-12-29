export type { RouteQuery, RouterHistoryState, NavigationAction } from './core.js';
import type { RouteQuery, RouterHistoryState } from './core.js';
export declare function parseRoutePath(value: string): {
    path: string;
    query: Record<string, string>;
};
export declare function routePath(path: string, query?: RouteQuery): string;
export declare function parseRouterHistoryState(value: unknown): RouterHistoryState | null;
