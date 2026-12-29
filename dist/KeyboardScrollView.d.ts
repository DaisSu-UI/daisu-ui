import type { CSSProperties } from '@lynx-js/types';
import type { ComponentProps } from '@lynx-js/react';
export type KeyboardScrollViewProps = Omit<ComponentProps<'scroll-view'>, 'style'> & {
    style?: CSSProperties;
    /** content adds scroll space; overlay preserves the frame and lets the keyboard cover siblings. */
    mode?: 'content' | 'overlay';
    /** Fill available space in a flex column. Disable for a content-sized sheet. */
    flexible?: boolean;
};
/** Input, Textarea, InputNumber and Search inherit keyboard avoidance without field-level options. */
export declare function KeyboardScrollView(props: KeyboardScrollViewProps): import("@lynx-js/react").JSX.Element;
