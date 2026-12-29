import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type TagTone = 'primary' | 'success' | 'info' | 'warning' | 'alert' | 'danger' | 'neutral';
export type TagType = 'default' | 'primary' | 'success' | 'warning' | 'alert' | 'danger' | 'volcano' | 'lightblue' | 'cyan' | 'pink' | 'purple';
export type TagSize = 'small' | 'medium' | 'default' | 'large' | 'extra-large';
export type TagVariant = 'light' | 'dark' | 'plain' | 'dashed' | 'text';
export type TagProps = {
    type?: TagType;
    size?: TagSize;
    variant?: TagVariant;
    /** Compatibility aliases. Explicit type / variant take priority. */
    tone?: TagTone;
    plain?: boolean;
    label?: string;
    children?: ReactNode;
    icon?: string;
    iconSlot?: ReactNode;
    add?: ReactNode;
    color?: string;
    bgColor?: string;
    round?: boolean;
    mark?: boolean;
    closable?: boolean;
    dynamic?: boolean;
    onTap?: () => void;
    onClose?: () => void;
    onConfirm?: (detail: {
        value: string;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export declare function Tag(props: TagProps): import("@lynx-js/react").JSX.Element;
