import type { NodesRef } from '@lynx-js/types';
import type { BubblePosition, BubbleRect } from '../bubblePosition.js';
import type { Ref } from '@lynx-js/react';
import type { BubbleRef, AnchoredBubbleProps } from "../AnchoredBubble.jsx";
/** Shared geometry and interaction for the public Tooltip and Popover. */
export declare function useBubbleController({ show, defaultShow, onShowChange, onChange, onOpen, onClose, placement, offset, visibleArrow, disabled, showClose, duration: durationProp, zIndex, rootPortal, className, style, arrowClassName, popClassName, popStyle, children, contentNode, kind, }: AnchoredBubbleProps, ref: Ref<BubbleRef>, contentKey: unknown): {
    readonly kind: "tooltip" | "popover";
    readonly rootPortal: boolean;
    readonly position: BubblePosition | undefined;
    readonly contentSize: {
        width: number;
        height: number;
    };
    readonly targetRect: BubbleRect | undefined;
    readonly zIndex: number;
    readonly requested: boolean;
    readonly duration: number;
    readonly popClassName: string;
    readonly popStyle: import("@lynx-js/types").CSSProperties | undefined;
    readonly contentRef: import("react").MutableRefObject<NodesRef | null>;
    readonly showClose: boolean;
    readonly onContentLayout: (width: number, height: number) => void;
    readonly visibleArrow: boolean;
    readonly arrowClassName: string;
    readonly contentNode: import("react").ReactNode;
    readonly request: (next: boolean) => void;
    readonly localeText: import("../locale.js").UiTranslate;
    readonly className: string;
    readonly style: import("@lynx-js/types").CSSProperties | undefined;
    readonly viewport: import("react").MutableRefObject<NodesRef | null>;
    readonly updateRef: import("react").MutableRefObject<() => void>;
    readonly target: import("react").MutableRefObject<NodesRef | null>;
    readonly children: import("react").ReactNode;
    readonly disabled: boolean;
};
export type BubbleRootState = ReturnType<typeof useBubbleController>;
