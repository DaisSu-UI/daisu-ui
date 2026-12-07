import { expect, test } from '@rstest/core';
import { previewImageFrame, previewSourceFrame, previewReturnFrame, previewTransformedFrame, previewComposedTransform } from './imagePreviewGeometry.js';

test('preview fits portrait, landscape and square images without stretching or losing the viewport offset', () => {
  const viewport = { left: 25, top: 70, width: 400, height: 800 };
  expect(previewImageFrame(viewport, { width: 1200, height: 600 })).toEqual({ left: 0, top: 300, width: 400, height: 200 });
  expect(previewImageFrame(viewport, { width: 200, height: 800 })).toEqual({ left: 100, top: 0, width: 200, height: 800 });
  expect(previewImageFrame(viewport, { width: 500, height: 500 })).toEqual({ left: 0, top: 200, width: 400, height: 400 });
  expect(previewSourceFrame({ left: 45, top: 100, width: 80, height: 80 }, viewport)).toEqual({ left: 20, top: 30, width: 80, height: 80 });
});

test('missing, detached, clipped and invalid thumbnails or image dimensions fall back to a fade', () => {
  const viewport = { left: 0, top: 0, width: 400, height: 800 };
  for (const source of [undefined, { left: -10, top: 20, width: 80, height: 80 }, { left: 0, top: 790, width: 80, height: 80 }, { left: 20, top: 0, width: 0, height: 80 }])
    expect(previewSourceFrame(source, viewport)).toBeUndefined();
  for (const width of [0, -1, Infinity, NaN]) expect(previewImageFrame(viewport, { width, height: 200 })).toBeUndefined();
});


test('returning a dragged or zoomed image keeps preview coordinates without reapplying host offsets', () => {
  const viewport = { left: 25, top: 95, width: 400, height: 800 };
  const dragged = { left: 48, top: 295, width: 320, height: 160 };
  expect(previewReturnFrame(viewport, { width: 800, height: 400 }, dragged)).toEqual(dragged);
  expect(previewReturnFrame(viewport, { width: 800, height: 400 })).toEqual({ left: 0, top: 300, width: 400, height: 200 });
  expect(previewSourceFrame({ left: 45, top: 125, width: 80, height: 80 }, viewport)).toEqual({ left: 20, top: 30, width: 80, height: 80 });
});

test('handoff uses the fitted image and displayed transform, including a partial zoom animation', () => {
  const viewport = { left: 25, top: 95, width: 400, height: 800 };
  const size = { width: 800, height: 400 };
  expect(previewTransformedFrame(viewport, size)).toEqual({ left: 0, top: 300, width: 400, height: 200 });
  expect(previewTransformedFrame(viewport, size, { x: 8, y: 75, scale: .8 })).toEqual({ left: 48, top: 395, width: 320, height: 160 });
  expect(previewTransformedFrame(viewport, size, { x: -30, y: 0, scale: 1.5 })).toEqual({ left: -130, top: 250, width: 600, height: 300 });
});

test('whole-page and image transforms compose before handing off to the shared shuttle', () => {
  const transform = previewComposedTransform({ x: 10, y: -20, scale: 2 }, { x: 30, y: 50, scale: .8 });
  expect(transform).toEqual({ x: 38, y: 34, scale: 1.6 });
  expect(previewTransformedFrame({ left: 0, top: 0, width: 400, height: 800 }, { width: 800, height: 400 }, transform))
    .toEqual({ left: -82, top: 274, width: 640, height: 320 });
});
