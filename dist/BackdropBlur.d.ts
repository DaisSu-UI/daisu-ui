import type { StandardProps } from '@lynx-js/types';
type BrowserBlurProps = StandardProps & {
    'blur-radius': string;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-backdrop-blur': BrowserBlurProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-backdrop-blur': BrowserBlurProps;
        }
    }
}
/** The existing overlay owns hit testing and visibility. */
export declare function BackdropBlur({ radius }: {
    radius?: number;
}): import("@lynx-js/react").JSX.Element | null;
export {};
