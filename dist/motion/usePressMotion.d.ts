import type { MainThread } from '@lynx-js/types';
/** Full Motion press feedback. Business events remain on the background thread. */
export declare function usePressMotion(enabled?: boolean): {
    'main-thread:ref': import("@lynx-js/react").MainThreadRef<MainThread.Element | null>;
    'main-thread:bindtouchstart': () => void;
    'main-thread:bindtouchend': () => void;
    'main-thread:bindtouchcancel': () => void;
    'main-thread:bindtouchmove': () => void;
};
