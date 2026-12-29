import type { ReactNode } from '@lynx-js/react';
import type { BaseEvent, CSSProperties, ImageErrorEvent } from '@lynx-js/types';
import type { AvatarSize } from './avatarModel.js';
export type AvatarProps = {
    src?: string;
    text?: string;
    icon?: string;
    size?: AvatarSize;
    shape?: 'round' | 'square';
    bgColor?: string;
    color?: string;
    alt?: string;
    mode?: 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'center';
    onTap?: () => void;
    onError?: (event: BaseEvent<'error', ImageErrorEvent>) => void;
    children?: ReactNode;
    className?: string;
    style?: CSSProperties;
};
export declare function Avatar(props: AvatarProps): import("@lynx-js/react").JSX.Element;
export type AvatarGroupItem = AvatarProps & {
    key?: string | number;
};
export type AvatarGroupProps = {
    items: readonly AvatarGroupItem[];
    maxCount?: number;
    cascading?: 'left-up' | 'right-up';
    size?: AvatarSize;
    shape?: 'round' | 'square';
    collapseAvatar?: string;
    vertical?: boolean;
    className?: string;
    style?: CSSProperties;
};
export declare function AvatarGroup(props: AvatarGroupProps): import("@lynx-js/react").JSX.Element;
