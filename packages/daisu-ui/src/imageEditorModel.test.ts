import { expect, test } from '@rstest/core';
import { imageEditorGeometry, imageEditorRequest, newImageEditorDraft, moveImageEditor } from './imageEditorModel.js';
import { createImageEditorAdapter, imageEditorMode } from './imageEditorAdapter.js';
const source = { uri: 'file:///prepared.png', width: 4000, height: 3000 }, viewport = { width: 400, height: 600 };
test('rotation, both flips and extreme pan/zoom always export within rotated source pixels', () => {
  for (const rotation of [0, 90, 180, 270] as const) for (const flipX of [false, true]) for (const flipY of [false, true]) {
    const draft = { ...newImageEditorDraft('16:9'), rotation, flipX, flipY, panX: 500, panY: -500, zoom: 4 };
    const request = imageEditorRequest(source, viewport, draft);
    const width = rotation % 180 ? source.height : source.width, height = rotation % 180 ? source.width : source.height;
    expect(request.crop.x).toBeGreaterThanOrEqual(0); expect(request.crop.y).toBeGreaterThanOrEqual(0);
    expect(request.crop.x + request.crop.width).toBeLessThanOrEqual(width + 0.00001);
    expect(request.crop.y + request.crop.height).toBeLessThanOrEqual(height + 0.00001);
    expect(request.output.width / request.output.height).toBeCloseTo(16 / 9, 2);
    expect(request.rotation).toBe(rotation); expect(request.flipX).toBe(flipX); expect(request.flipY).toBe(flipY);
  }
});
test('export is independent of device pixels and preserves original resolution with bounded output', () => {
  const draft = newImageEditorDraft();
  expect(imageEditorRequest(source, viewport, draft).crop).toEqual({ x: 0, y: 0, width: 4000, height: 3000 });
  expect(imageEditorRequest(source, viewport, draft).output).toEqual({ width: 4000, height: 3000, fileType: 'png', quality: 1 });
  const rotated = imageEditorRequest(source, viewport, { ...draft, rotation: 90 }, { maxOutputSize: 1000, fileType: 'jpg' });
  expect(rotated.output).toEqual({ width: 750, height: 1000, fileType: 'jpg', quality: 1 });
  expect(imageEditorRequest(source, viewport, newImageEditorDraft('1:1'), { exportScale: 2 }).output.width).toBe(720);
});
test('free crop handles resize independent axes and fixed ratios remain locked', () => {
  const points = [{ x: 50, y: 50 }], moved = [{ x: 100, y: 130 }];
  const free = moveImageEditor(source, viewport, { points, start: newImageEditorDraft('free'), corner: 0 }, moved);
  const g = imageEditorGeometry(source, viewport, free);
  expect(g.frame.width).toBeLessThan(g.base.width); expect(g.frame.height).toBeLessThan(g.base.height);
  expect(free.frameX).not.toBe(free.frameY);
  const locked = moveImageEditor(source, viewport, { points, start: newImageEditorDraft('4:3'), corner: 0 }, moved);
  expect(locked.frameX).toBe(locked.frameY);
  const lg = imageEditorGeometry(source, viewport, locked); expect(lg.frame.width / lg.frame.height).toBeCloseTo(4 / 3);
});
test('pinch anchors its center and refuses unbounded zoom', () => {
  const draft = { ...newImageEditorDraft(), zoom: 2 };
  const next = moveImageEditor(source, viewport, { start: draft, points: [{ x: 100, y: 300 }, { x: 300, y: 300 }] }, [{ x: -1000, y: 300 }, { x: 1400, y: 300 }], 4);
  expect(next.zoom).toBe(4); expect(next.panX).toBeCloseTo(0); expect(next.panY).toBeCloseTo(0);
});
test('auto selects App without browser globals and browser for web runtime', () => {
  for (const platform of ['ios', 'android', 'harmony', '']) expect(imageEditorMode('auto', platform)).toBe('app');
  expect(imageEditorMode('auto', 'web')).toBe('browser'); expect(imageEditorMode('app', 'web')).toBe('app');
});
test('host adapter rejects acknowledgements and invalid result sizes', async () => {
  const request = imageEditorRequest(source, viewport, newImageEditorDraft());
  const invalid = createImageEditorAdapter(async () => true);
  await expect(invalid.prepare({ uri: 'x' })).rejects.toThrow(); await expect(invalid.export(request)).rejects.toThrow();
  const calls: string[] = [];
  const adapter = createImageEditorAdapter(async method => { calls.push(method);
    return method === 'media.image.prepare' ? source : { tempFilePath: '/tmp/result.png', ...request.output }; });
  expect(await adapter.prepare({ uri: 'x' })).toEqual(source);
  expect((await adapter.export(request)).width).toBe(4000); await adapter.release?.('/tmp/result.png');
  expect(calls).toEqual(['media.image.prepare', 'media.image.export', 'media.image.release']);
});
