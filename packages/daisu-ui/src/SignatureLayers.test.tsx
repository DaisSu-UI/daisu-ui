import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { SignatureLayers } from './SignatureLayers.js';
import * as model from './signatureModel.js';
import type { SignatureStroke } from './signatureModel.js';
afterEach(() => { cleanup(); rstest.restoreAllMocks(); });

const sample = (i: number) => ({ x: i % 300, y: i * 7 % 150, width: 2 + i % 4, time: i });
test('transparent signature backgrounds use SVG none and keep PNG alpha transparent', () => {
  expect(model.signatureSvg([], 100, 80)).toContain('fill="none"');
  expect(model.signatureSvg([], 100, 80, '#fff')).toContain('fill="#fff"');
  expect(model.signatureColor('transparent')).toEqual([0, 0, 0, 0]);
});
test('signature partitions preserve every segment and pressure value without extra ink at seams', () => {
  const stroke: SignatureStroke = { color: '#12345680', points: Array.from({ length: 1025 }, (_, i) => sample(i)) };
  const ink = (svg: string) => svg.match(/<g[^>]*>([\s\S]*)<\/g>/)![1];
  const parts = [];
  for (let start = 0; start < stroke.points.length; start += 256) parts.push(ink(model.signatureSvgRange(stroke, start, start + 256, 300, 150)));
  expect(parts.join('')).toBe(ink(model.signatureSvg([stroke], 300, 150)));
});

test('drawing after a long history serializes a bounded slice and retains old SVG nodes', () => {
  const stroke: SignatureStroke = { color: '#000', points: Array.from({ length: 20000 }, (_, i) => sample(i)) };
  const encode = rstest.spyOn(model, 'signatureSvgRange');
  const draw = () => <SignatureLayers strokes={[stroke]} width={300} height={150} background="#fff" />;
  const screen = render(draw());
  const first = screen.container.querySelector('.ui-signature-stroke'), content = first!.getAttribute('content');
  encode.mockClear();
  stroke.points.push(sample(20000));
  screen.rerender(draw());
  expect(encode).toHaveBeenCalledTimes(1);
  const [, start, end] = encode.mock.calls[0]!;
  expect(end - start).toBeLessThanOrEqual(256);
  expect(screen.container.querySelector('.ui-signature-stroke')).toBe(first);
  expect(first!.getAttribute('content')).toBe(content);
  expect(stroke.points).toHaveLength(20001);
});
