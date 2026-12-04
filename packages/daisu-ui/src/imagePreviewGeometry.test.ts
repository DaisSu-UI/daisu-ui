import { expect, test } from '@rstest/core';
import { previewImageFrame, previewSourceFrame } from './imagePreviewGeometry.js';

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
