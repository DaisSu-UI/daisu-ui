import { expect, test } from '@rstest/core';
import { resolvePreviewConfig } from './imagePreviewConfig.js';
import type { ImagePreviewGestureConfig, ImagePreviewSlideConfig } from './imagePreviewConfig.js';
import { newPreviewGesture, initializePreviewGesture, startPreviewGesture, movePreviewGesture, finishPreviewGesture, previewDismissOpacity } from './imagePreviewGestureModel.js';
const point = (clientX: number, clientY: number) => ({ clientX, clientY });
function image(gesture?: ImagePreviewGestureConfig, slide?: ImagePreviewSlideConfig, maximum = 3) {
  const state = { ...newPreviewGesture(resolvePreviewConfig(gesture, slide, maximum)), width: 400, height: 800, imageWidth: 400, imageHeight: 800 };
  initializePreviewGesture(state); return state;
}
test('JSON configuration stays finite and respects zoom/animation limits and zero durations', () => {
  const c = resolvePreviewConfig({ minScale: 9, initialScale: Infinity, animationMinScale: 8, animationMaxScale: 1, animationDuration: 0, speed: NaN },
    { closeThreshold: NaN, resetPageDuration: 0, minScale: Infinity }, 2);
  expect(c.minScale).toBe(2); expect(c.initialScale).toBe(2);
  expect(c.animationMinScale).toBe(2); expect(c.animationMaxScale).toBe(2);
  expect(c.animationDuration).toBe(0); expect(c.resetPageDuration).toBe(0);
  expect(c.speed).toBe(1); expect(c.closeThreshold).toBe(1 / 6); expect(c.slideMinScale).toBe(.8);
  expect(Object.values(c).filter(v => typeof v === 'number').every(Number.isFinite)).toBe(true);
  expect(resolvePreviewConfig(null as unknown as ImagePreviewGestureConfig, null as unknown as ImagePreviewSlideConfig).initialScale).toBe(1);
});
test('initial alignment exposes the requested edge of a zoomed portrait', () => {
  const top = image({ initialScale: 2, initialAlignment: 'top-left' });
  expect([top.scale, top.x, top.y]).toEqual([2, 200, 400]);
  const bottom = image({ initialScale: 2, initialAlignment: 'bottom-right' });
  expect([bottom.scale, bottom.x, bottom.y]).toEqual([2, -200, -400]);
});
test('pinch may overshoot configured limits but release settles within resting limits', () => {
  const s = image({ minScale: .8, animationMinScale: .6, animationMaxScale: 4 });
  startPreviewGesture(s, [point(150, 400), point(250, 400)], true);
  movePreviewGesture(s, [point(175, 400), point(225, 400)], 3, true);
  expect(s.scale).toBe(.6);
  finishPreviewGesture(s, [], false, true); expect(s.scale).toBe(.8);
  startPreviewGesture(s, [point(150, 400), point(250, 400)], true);
  movePreviewGesture(s, [point(-300, 400), point(700, 400)], 3, true);
  expect(s.scale).toBe(4);
  finishPreviewGesture(s, [], false, true); expect(s.scale).toBe(3);
});
test('pan sensitivity and optional momentum remain within real image edges', () => {
  const s = image({ initialScale: 2, speed: 2, inertialSpeed: 100 });
  startPreviewGesture(s, [point(200, 400)], true);
  movePreviewGesture(s, [point(225, 400)], 3, true);
  expect(s.x).toBe(50);
  s.velocityX = 2; s.lastAt = Date.now();
  finishPreviewGesture(s, [], false, true);
  expect(s.x).toBe(200);
});
test('upward and horizontal slide directions are configurable and preserve horizontal paging by default', () => {
  const up = image({}, { slideDirection: 'negative', closeThreshold: .1 });
  startPreviewGesture(up, [point(200, 400)], true);
  movePreviewGesture(up, [point(200, 300)], 3, true);
  expect(up.slideY).toBe(-100); expect(finishPreviewGesture(up, [], false, true)).toBe(true);
  const horizontal = image({}, { slideAxis: 'horizontal', slideDirection: 'both', closeThreshold: .2 });
  startPreviewGesture(horizontal, [point(200, 400)], true);
  movePreviewGesture(horizontal, [point(100, 400)], 3, true);
  expect(finishPreviewGesture(horizontal, [], false, true)).toBe(true);
  const normal = image();
  startPreviewGesture(normal, [point(200, 400)], true);
  expect(movePreviewGesture(normal, [point(100, 400)], 3, true)).toBe(false);
  expect(normal.mode).toBe('page');
});
test('center anchoring and locked cross axis match the Flutter page transform', () => {
  const s = image({}, { scaleAnchor: 'center', lockCrossAxis: true, minScale: .7 });
  startPreviewGesture(s, [point(70, 180)], true);
  movePreviewGesture(s, [point(95, 280)], 3, true);
  expect([s.x, s.y, s.scale]).toEqual([0, 100, .75]);
});
test('scale, close threshold and backdrop distance are independent viewport ratios', () => {
  const s = image({}, { minScale: .6, scaleDistance: 1, backgroundFadeDistance: .25, closeThreshold: .4 });
  startPreviewGesture(s, [point(200, 300)], true);
  movePreviewGesture(s, [point(200, 400)], 3, true);
  expect(s.scale).toBe(.875); expect(previewDismissOpacity(s)).toBe(.5);
  expect(finishPreviewGesture(s, [], false, true)).toBe(false);
});
test('a configured resting scale below one does not become a dismissal on touch-down', () => {
  const s = image({ minScale: .8, initialScale: .8 });
  expect(startPreviewGesture(s, [point(200, 300)], true)).toBe(false);
  expect(s.mode).toBe('pending');
  movePreviewGesture(s, [point(200, 330)], 3, true);
  expect(finishPreviewGesture(s, [], false, true)).toBe(false); expect(s.scale).toBe(.8);
});
test('a both-axis threshold uses diagonal travel and disabled dismiss never claims paging', () => {
  const s = image({}, { slideAxis: 'both', slideDirection: 'both', closeThreshold: .1 });
  startPreviewGesture(s, [point(200, 400)], true);
  movePreviewGesture(s, [point(270, 470)], 3, true);
  expect(finishPreviewGesture(s, [], false, true)).toBe(true);
  const disabled = image({}, { slideAxis: 'horizontal' });
  startPreviewGesture(disabled, [point(200, 400)], true);
  expect(movePreviewGesture(disabled, [point(300, 400)], 3, false)).toBe(false);
});
