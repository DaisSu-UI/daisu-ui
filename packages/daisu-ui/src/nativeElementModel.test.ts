import { expect, test } from '@rstest/core';
import { normalizeMapConfig, playableVideoUrl } from './nativeElementModel.js';

test('invalid camera values are clamped and marker identities remain unique', () => {
  const config = normalizeMapConfig({ center: { latitude: 999, longitude: 0 }, zoom: Infinity,
    markers: [{ id: 'a', latitude: 31, longitude: 121 }, { id: 'a', latitude: 32, longitude: 122 }, { id: 'bad', latitude: NaN, longitude: 0 }] });
  expect(config.center).toEqual({ latitude: 39.9087, longitude: 116.3975 });
  expect(config.zoom).toBe(14);
  expect(config.markers).toHaveLength(1);
  expect(normalizeMapConfig({ zoom: 100 }).zoom).toBe(20);
  expect(normalizeMapConfig({ zoom: -3, gestures: false, selectable: false }).gestures).toBe(false);
  expect(normalizeMapConfig({ markers: Array.from({ length: 200 }, (_, id) => ({ id: String(id), latitude: 31, longitude: 121 })) }).markers).toHaveLength(100);
});
test('video URLs require HTTP(S) and work without a browser URL constructor', () => {
  expect(playableVideoUrl('https://example.com/video.mp4?token=1')).toContain('https://');
  for (const url of ['', 'file:///tmp/a.mp4', 'javascript:alert(1)', 'https://', 'https://example.com/a b']) expect(playableVideoUrl(url)).toBe('');
});
