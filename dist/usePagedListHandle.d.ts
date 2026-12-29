import type { RefObject } from '@lynx-js/react';
import type { MainThread, NodesRef } from '@lynx-js/types';
import type { PagedListRootState } from "./primitives/PagedList.jsx";
export declare function usePagedListHandle(state: PagedListRootState, list: RefObject<NodesRef | null>, beforeScroll?: (automatic: boolean) => void): {
    onLayoutComplete: (event: {
        currentTarget: MainThread.Element;
        detail?: Record<string, unknown>;
        params?: Record<string, unknown>;
    }) => void;
    onLayoutChange: (event: MainThread.LayoutChangeEvent) => void;
    methods: {
        scrollTo: (animated: boolean, alignTo: "top" | "bottom" | "middle" | "none", index?: number, offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        scrollIntoID: (animated: boolean, alignTo: "top" | "bottom" | "middle" | "none", listItemID: string, id: string, index: number, offset?: number, success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        autoScroll: (rate: `${number}px` | `${number}rpx` | `${number}ppx` | `${number}rem` | `${number}em` | `${number}vw` | `${number}vh`, start: boolean, autoStop: boolean) => void;
        getVisibleCells: (success?: (res: unknown) => void, fail?: (res: unknown) => void) => void;
        changeHasMoreStatus: (hasMore: boolean) => void;
    };
    dispose: () => void;
};
