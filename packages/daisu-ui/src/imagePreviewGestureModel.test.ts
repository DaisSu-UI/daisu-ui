import { expect, test } from '@rstest/core';
import { newPreviewGesture, startPreviewGesture, movePreviewGesture, finishPreviewGesture,
  togglePreviewZoom, previewGestureRect } from './imagePreviewGestureModel.js';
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
