import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type CardProps = {
    title?: ReactNode;
    description?: string;
    children?: ReactNode;
    footer?: ReactNode;
    variant?: 'business' | 'standard';
    type?: 'rectangle';
    /** Enable Button's shared press feedback across the entire card, including whitespace. */
    pressable?: boolean;
    customTitleClass?: string;
    customContentClass?: string;
    customFooterClass?: string;
    className?: string;
    style?: CSSProperties;
};
export declare function Card({ title, description, children, footer, variant, type, pressable, customTitleClass, customContentClass, customFooterClass, className, style, }: CardProps): import("@lynx-js/react").JSX.Element;
export declare function SectionTitle({ eyebrow, title, description, }: {
    eyebrow?: string;
    title: string;
    description?: string;
}): import("@lynx-js/react").JSX.Element;
