import type { NodesRef } from '@lynx-js/types';
type Options = {
    listId: string;
    vertical: boolean;
    browser: boolean;
    refactored: boolean;
    debugLogLevel?: number;
    changeHasMore: (value: boolean) => void;
};
/** 后台UI方法桥；与MTS/原生刷新共用同一组滚动方法，不持有主线程节点。 */
export declare function createPagedListController(access: {
    list: () => NodesRef | null;
    select: (selector: string) => NodesRef;
    options: () => Options;
    beforeScroll?: (automatic: boolean) => void;
}): {
    methods: {
        scrollTo: (animated: boolean, alignTo: "top" | "bottom" | "middle" | "none", index?: number, offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        scrollIntoID: (animated: boolean, alignTo: "top" | "bottom" | "middle" | "none", listItemID: string, id: string, index: number, offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        autoScroll: (rate: `${number}px` | `${number}rpx` | `${number}ppx` | `${number}rem` | `${number}em` | `${number}vw` | `${number}vh`, start: boolean, autoStop: boolean) => void;
        getVisibleCells: (success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        changeHasMoreStatus: (hasMore: boolean) => void;
    };
    dispose: () => void;
};
export {};
