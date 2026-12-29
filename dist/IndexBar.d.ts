import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { AnchorIndex, IndexBarSection } from './indexBarModel.js';
export type IndexAnchorProps = {
    index: AnchorIndex;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export declare function IndexAnchor(props: IndexAnchorProps): import("@lynx-js/react").JSX.Element;
export type IndexBarRenderItem<T> = {
    item: T;
    itemIndex: number;
    section: IndexBarSection<T>;
    sectionIndex: number;
};
export type IndexBarProps<T> = HapticFeedbackProps & {
    listId: string;
    sections: readonly IndexBarSection<T>[];
    renderItem: (state: IndexBarRenderItem<T>) => ReactNode;
    renderAnchor?: (state: {
        section: IndexBarSection<T>;
        sectionIndex: number;
    }) => ReactNode;
    getItemKey?: (state: IndexBarRenderItem<T>) => string | number;
    sticky?: boolean;
    itemHeight?: number;
    anchorHeight?: number;
    onChange?: (event: {
        index: AnchorIndex;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
/** Stable, predictable row sizes let the native List jump without mounting every city. */
export declare function IndexBar<T>(props: IndexBarProps<T>): import("@lynx-js/react").JSX.Element;
export type Point = {
    clientY?: number;
    pageY?: number;
    y?: number;
};
export type Pointer = Point & {
    touches?: Point[];
    changedTouches?: Point[];
    detail?: Point;
};
export type RailRect = {
    top: number;
    height: number;
};
export type Drag = {
    sequence: number;
    pressed: boolean;
    ended: boolean;
    moved: boolean;
    point: number;
    rect?: RailRect;
};
