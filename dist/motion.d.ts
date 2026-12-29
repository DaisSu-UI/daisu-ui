/** Full official Lynx Motion API. No Motion Mini or browser motion.* wrappers. */
export { stagger, motionValue, spring, mix, progress, mapValue, clamp, transformValue, useMotionValueRef, useMotionValueRefEvent } from '@lynx-js/motion';
export { animate, springValue, styleEffect } from './motion/official.js';
export type { MotionValue } from '@lynx-js/motion';
export { usePressMotion } from './motion/usePressMotion.js';
export { animateStyles } from './motion/animateStyles.js';
export type { MotionStyles, MotionStyleSnapshot, StyleMotionOptions } from './motion/animateStyles.js';
export { SharedTransition } from "./motion/SharedTransition.jsx";
export type { SharedTransitionProps } from "./motion/SharedTransition.jsx";
export type { SharedTransitionEasing, SharedTransitionEasingConfig } from './motion/sharedEasing.js';
