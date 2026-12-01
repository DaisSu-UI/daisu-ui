import { animate, mix } from '@lynx-js/motion';
import type { MainThread } from '@lynx-js/types';
import { ensureMotionRuntime } from './runtime.js';

export type MotionStyles = Record<string, string | number | readonly (string | number)[]>;
export type MotionStyleSnapshot = Record<string, string | number>;
export type StyleMotionOptions = {
  duration?: number;
  ease?: 'linear' | 'easeIn' | 'easeOut' | 'easeInOut' | readonly [number, number, number, number];
  type?: 'tween' | 'spring';
  stiffness?: number;
  damping?: number;
  mass?: number;
};

/**
 * Full Motion interpolation with Lynx style writes. This avoids DOM instanceof
 * checks in the upstream element adapter, including on the H5 main thread.
 * Pass a main-thread-ref snapshot to retain values when animations interrupt.
 * Durations follow Motion and use seconds.
 */
export function animateStyles(
  node: MainThread.Element,
  targets: MotionStyles,
  options: StyleMotionOptions = {},
  snapshot: MotionStyleSnapshot = {},
): ReturnType<typeof animate> {
  'main thread';
  ensureMotionRuntime();
  const keys = Object.keys(targets);
  const frames: (string | number)[][] = keys.map((key) => {
    const target = targets[key]!;
    if (typeof target !== 'number' && typeof target !== 'string') return [...target];
    const start =
      snapshot[key] ??
      (key === 'opacity' || key.startsWith('scale')
        ? 1
        : key === 'transform'
          ? 'none'
          : key.toLowerCase().includes('color')
            ? 'transparent'
            : 0);
    return [start, target];
  });
  return animate(0, 1, {
    ...options,
    ease:
      typeof options.ease === 'string' || options.ease === undefined
        ? options.ease
        : ([...options.ease] as [number, number, number, number]),
    onUpdate: (progress) => {
      const styles: Record<string, string> = {};
      for (let i = 0; i < keys.length; i++) {
        const key = keys[i]!,
          values = frames[i]!;
        if (!values.length) continue;
        const at = progress * (values.length - 1);
        const index = Math.max(0, Math.min(Math.floor(at), Math.max(0, values.length - 2)));
        const value =
          values.length === 1 ? values[0]! : mix(values[index]!, values[index + 1]!)(at - index);
        snapshot[key] = value;
        if (!['x', 'y', 'scale', 'scaleX', 'scaleY', 'rotate'].includes(key))
          styles[key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)] = String(value);
      }
      const transforms: string[] = [];
      if (snapshot.x !== undefined)
        transforms.push(
          `translateX(${typeof snapshot.x === 'number' ? `${snapshot.x}px` : snapshot.x})`,
        );
      if (snapshot.y !== undefined)
        transforms.push(
          `translateY(${typeof snapshot.y === 'number' ? `${snapshot.y}px` : snapshot.y})`,
        );
      if (snapshot.rotate !== undefined)
        transforms.push(
          `rotate(${typeof snapshot.rotate === 'number' ? `${snapshot.rotate}deg` : snapshot.rotate})`,
        );
      if (snapshot.scale !== undefined) transforms.push(`scale(${snapshot.scale})`);
      if (snapshot.scaleX !== undefined) transforms.push(`scaleX(${snapshot.scaleX})`);
      if (snapshot.scaleY !== undefined) transforms.push(`scaleY(${snapshot.scaleY})`);
      if (transforms.length) styles.transform = transforms.join(' ');
      node.setStyleProperties(styles);
    },
  });
}
