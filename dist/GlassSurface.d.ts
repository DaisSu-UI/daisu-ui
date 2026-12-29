import type { ButtonGlassOptions } from './buttonEffect.js';
/** Decorative material; the owning control keeps its content, size and events. */
export declare function GlassSurface({ className, interactive, options }: {
    className?: string;
    interactive?: boolean;
    options?: ButtonGlassOptions;
}): import("@lynx-js/react").JSX.Element;
export declare function GlassBackdrop({ glass, active, thick }: {
    glass?: ButtonGlassOptions;
    active?: boolean;
    thick?: boolean;
}): import("@lynx-js/react").JSX.Element;
