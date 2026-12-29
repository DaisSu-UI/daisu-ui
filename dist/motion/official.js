import { animate as lynxAnimate, springValue as lynxSpringValue, styleEffect as lynxStyleEffect, } from '@lynx-js/motion';
import { ensureMotionRuntime } from './runtime.js';
/** Preserve upstream overloads while supplying the clock required by Lynx hosts. */
export const animate = ((...args) => {
    'main thread';
    ensureMotionRuntime();
    return lynxAnimate(...args);
});
export const springValue = ((...args) => {
    'main thread';
    ensureMotionRuntime();
    return lynxSpringValue(...args);
});
export const styleEffect = ((...args) => {
    'main thread';
    ensureMotionRuntime();
    return lynxStyleEffect(...args);
});
