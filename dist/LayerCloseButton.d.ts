import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonEffect, ButtonGlassOptions } from './buttonEffect.js';
import type { IconProps } from "./Icon.jsx";
/** Shared close control for popup surfaces; positioning belongs to the surface. */
export declare function LayerCloseButton({ show, onClose, label, className, style, children, effect, glass, icon, iconColor, }: {
    show: boolean;
    onClose: () => void;
    label: string;
    className: string;
    style?: CSSProperties;
    children?: ReactNode;
    effect?: ButtonEffect;
    glass?: ButtonGlassOptions;
    icon?: IconProps['name'];
    iconColor?: string;
}): import("@lynx-js/react").JSX.Element;
