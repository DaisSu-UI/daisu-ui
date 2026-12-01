import type { MainThread } from '@lynx-js/types';
import type { MotionStyles, MotionStyleSnapshot, StyleMotionOptions } from '../../packages/daisu-ui/src/motion/animateStyles.js';

/** Component lifecycle driver. Real interpolation is tested in the browser. */
export function animateStyles(node: MainThread.Element, targets: MotionStyles, options: StyleMotionOptions = {}, snapshot: MotionStyleSnapshot = {}) {
  'main thread';
  let finished = false;
  const callbacks: (() => void)[] = [];
  const timer = setTimeout(() => {
    const host = globalThis as unknown as { __BACKGROUND__: boolean; lynxTestingEnv: { switchToMainThread: () => void; switchToBackgroundThread: () => void } };
    const background = host.__BACKGROUND__;
    host.lynxTestingEnv.switchToMainThread();
    try {
    const styles: Record<string, string> = {};
    for (const key of Object.keys(targets)) {
      const target = targets[key]!;
      const value = typeof target === 'number' || typeof target === 'string' ? target : target[target.length - 1]!;
      snapshot[key] = value;
      styles[key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`)] = String(value);
    }
    node.setStyleProperties(styles);
    finished = true;
    callbacks.splice(0).forEach(callback => callback());
    } finally { if (background) host.lynxTestingEnv.switchToBackgroundThread(); }
  }, (options.duration ?? .3) * 1000);
  return {
    stop: () => clearTimeout(timer),
    then: (callback: () => void) => { if (finished) callback(); else callbacks.push(callback); },
  };
}
