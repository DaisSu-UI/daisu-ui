import { expect, test } from '@rstest/core';
import { newPreviewGesture, startPreviewGesture, movePreviewGesture, finishPreviewGesture,
  togglePreviewZoom, previewGestureRect, previewEventPoints, previewDismissOpacity } from './imagePreviewGestureModel.js';
const point = (clientX: number, clientY: number) => ({ clientX, clientY });
function image() {
  return { ...newPreviewGesture(), width: 400, height: 800, imageWidth: 800, imageHeight: 400 };
}
test('pinch zoom follows its focal point, clamps zoom/pan and never dismisses when one finger remains', () => {
  const s = image();
  startPreviewGesture(s, [point(150, 400)], true);
  expect(startPreviewGesture(s, [point(150, 400), point(250, 400)], true)).toBe(true);
  movePreviewGesture(s, [point(50, 400), point(350, 400)], 3, true);
  expect(s.scale).toBe(3);
  expect(previewGestureRect(s)).toEqual({ left: -400, top: 100, width: 1200, height: 600 });
  finishPreviewGesture(s, [point(50, 400)], false, true);
  movePreviewGesture(s, [point(5000, 6000)], 3, true);
  expect(s.x).toBe(400); expect(s.y).toBe(0);
  expect(finishPreviewGesture(s, [], false, true)).toBe(false);
  expect(s.suppressed).toBe(true);
});
test('horizontal paging, small drags, upward swipes and cancelled dismissals cannot close the preview', () => {
  const s = image();
  startPreviewGesture(s, [point(200, 300)], true);
  expect(movePreviewGesture(s, [point(100, 310)], 3, true)).toBe(false);
  expect(s.mode).toBe('page');
  expect(finishPreviewGesture(s, [], false, true)).toBe(false);
  for (const [y, cancelled] of [[330, false], [100, false], [600, true]] as const) {
    startPreviewGesture(s, [point(200, 300)], true);
    movePreviewGesture(s, [point(210, y)], 3, true);
    expect(finishPreviewGesture(s, [], cancelled, true)).toBe(false);
    expect([s.scale, s.x, s.y]).toEqual([1, 0, 0]);
  }
});
test('downward dismiss uses a viewport threshold and preserves the actual return frame', () => {
  const s = image();
  startPreviewGesture(s, [point(200, 300)], true);
  movePreviewGesture(s, [point(220, 500)], 3, true);
  const frame = previewGestureRect(s);
  expect(finishPreviewGesture(s, [], false, true)).toBe(true);
  expect(previewGestureRect(s)).toEqual(frame);
  expect(s.scale).toBeLessThan(1); expect(frame.top).toBeGreaterThan(300);
  const disabled = image();
  startPreviewGesture(disabled, [point(200, 300)], false);
  movePreviewGesture(disabled, [point(220, 600)], 3, false);
  expect(finishPreviewGesture(disabled, [], false, false)).toBe(false);
});
test('double tap restores the original image and invalid zoom settings stay finite', () => {
  const s = image();
  togglePreviewZoom(s, point(100, 400), 3, 2);
  expect([s.scale, s.x, s.y]).toEqual([2, 100, 0]);
  togglePreviewZoom(s, point(100, 400), 3, 2);
  expect([s.scale, s.x, s.y]).toEqual([1, 0, 0]);
  togglePreviewZoom(s, point(100, 400), NaN, Infinity);
  expect(s.scale).toBe(2);
});


test('native release removes only changed pointer IDs and uses view coordinates instead of host coordinates', () => {
  const first = { identifier: 0, clientX: 150, clientY: 495, pageX: 150, pageY: 400 };
  const second = { identifier: 1, clientX: 250, clientY: 495, pageX: 250, pageY: 400 };
  expect(previewEventPoints([first, second], [first], false, false)).toEqual([
    { identifier: 0, clientX: 150, clientY: 400 }, { identifier: 1, clientX: 250, clientY: 400 },
  ]);
  expect(previewEventPoints([first, second], [second], true, false)).toEqual([{ identifier: 0, clientX: 150, clientY: 400 }]);
  expect(previewEventPoints([first], [first], true, false)).toEqual([]);
  const s = image();
  startPreviewGesture(s, previewEventPoints([first], [first], false, false), true);
  movePreviewGesture(s, [{ clientX: 150, clientY: 600 }], 3, true);
  expect(finishPreviewGesture(s, previewEventPoints([first], [first], true, false), false, true)).toBe(true);
  expect(s.mode).toBe('idle');
});

test('browser release keeps remaining touches and client coordinates even on a scrolled page', () => {
  const first = { identifier: 0, clientX: 150, clientY: 400, pageX: 150, pageY: 900 };
  const second = { identifier: 1, clientX: 250, clientY: 400, pageX: 250, pageY: 900 };
  expect(previewEventPoints([first], [second], true, true)).toEqual([{ identifier: 0, clientX: 150, clientY: 400 }]);
  expect(previewEventPoints([], [first], true, true)).toEqual([]);
});


test('downward slide keeps the grabbed point under the finger and limits shrink to extended_image scale', () => {
  const s = image(), grab = point(70, 180);
  startPreviewGesture(s, [grab], true);
  for (const [dx, dy] of [[12, 40], [36, 120], [-25, 240]] as const) {
    movePreviewGesture(s, [point(grab.clientX + dx, grab.clientY + dy)], 3, true);
    expect(s.scale).toBeGreaterThanOrEqual(.8);
    expect(s.width / 2 + s.x + (grab.clientX - s.width / 2) * s.scale).toBeCloseTo(grab.clientX + dx);
    expect(s.height / 2 + s.y + (grab.clientY - s.height / 2) * s.scale).toBeCloseTo(grab.clientY + dy);
    expect(previewDismissOpacity(s)).toBeCloseTo(Math.max(0, 1 - dy / (s.height / 2)));
  }
});

test('short slides rebound without image drift and close threshold uses finger travel rather than anchor compensation', () => {
  const s = image();
  startPreviewGesture(s, [point(200, 760)], true);
  movePreviewGesture(s, [point(200, 850)], 3, true);
  expect(s.y).toBeGreaterThan(144);
  expect(s.dismissDistance).toBe(90);
  expect(finishPreviewGesture(s, [], false, true)).toBe(false);
  expect([s.x, s.y, s.scale, previewDismissOpacity(s)]).toEqual([0, 0, 1, 1]);
});

test('dismiss threshold follows extended_image source rather than its outdated README', () => {
  for (const [distance, closes] of [[100, false], [101, true]] as const) {
    const s = { ...image(), height: 600 };
    startPreviewGesture(s, [point(200, 300)], true);
    movePreviewGesture(s, [point(200, 300 + distance)], 3, true);
    expect(finishPreviewGesture(s, [], false, true)).toBe(closes);
  }
});


test('grabbing an interrupted rebound continues from the displayed frame without a position jump', () => {
  const s = image();
  startPreviewGesture(s, [point(100, 200)], true);
  movePreviewGesture(s, [point(120, 250)], 3, true);
  const grab = point(180, 300), before = { x: s.x, y: s.y, scale: s.scale };
  startPreviewGesture(s, [grab], true);
  movePreviewGesture(s, [point(186, 312)], 3, true);
  const pixelX = (grab.clientX - s.width / 2 - before.x) / before.scale;
  const pixelY = (grab.clientY - s.height / 2 - before.y) / before.scale;
  expect(s.width / 2 + s.x + pixelX * s.scale).toBeCloseTo(186);
  expect(s.height / 2 + s.y + pixelY * s.scale).toBeCloseTo(312);
  startPreviewGesture(s, [point(100, 200), point(200, 200)], true);
  expect(previewDismissOpacity(s)).toBe(1);
});
