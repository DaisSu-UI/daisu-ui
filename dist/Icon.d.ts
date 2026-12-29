import type { IconName } from './icons/paths.js';
export type IconProps = {
    name: IconName | (string & {});
    color?: string;
    size?: number;
    className?: string;
    accessibilityLabel?: string;
    onTap?: () => void;
};
/** Bundled SVG glyphs, rendered without icon fonts or pseudo-elements. */
export declare function Icon(props: IconProps): import("@lynx-js/react").JSX.Element;
