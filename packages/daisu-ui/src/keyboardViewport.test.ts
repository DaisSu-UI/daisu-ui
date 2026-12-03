import { afterEach, expect, rstest, test } from '@rstest/core';
import { createKeyboardViewport, keyboardHeightInCssPixels, keyboardOverlayLayout, keyboardScrollOffset } from './keyboardViewport.js';

afterEach(() => { rstest.useRealTimers(); });
const settle = () => rstest.advanceTimersByTimeAsync(40);
test('filter keyboard overlay preserves the original frame while reducing only the visible scroll region', () => {
  const frame = { top: 429, bottom: 683 };
  expect(keyboardOverlayLayout(frame, 770, 280)).toEqual({ height: 254, visible: 61, covered: 193 });
  expect(keyboardOverlayLayout(frame, 770, 0)).toEqual({ height: 254, visible: 254, covered: 0 });
  expect(keyboardOverlayLayout({ top: 100, bottom: 300 }, 770, 280)).toEqual({ height: 200, visible: 200, covered: 0 });
  expect(keyboardOverlayLayout(frame, 770, 400)).toEqual({ height: 254, visible: 0, covered: 254 });
});
test('filter overlay scrolls the obscured field inside the sheet and restores its previous offset when the keyboard hides', async () => {
  rstest.useFakeTimers();
  let height = 0, offset = 0;
  const scroll = rstest.fn((next: number) => { offset = next; });
  const frame = { top: 429, bottom: 683 };
  const viewport = createKeyboardViewport<string>({
    field: async () => ({ top: 483, bottom: 521 }),
    viewport: async () => ({ top: frame.top, bottom: frame.top + keyboardOverlayLayout(frame, 770, height).visible }),
    screenHeight: () => 770, offset: async () => offset, scroll, inset: next => { height = next; },
  });
  viewport.onFocus('creditCode'); viewport.onKeyboardHeightChange({ height: 280 });
  await settle();
  expect(scroll).toHaveBeenLastCalledWith(42);
  viewport.onKeyboardHeightChange({ height: 0 }); await settle();
  expect(scroll).toHaveBeenLastCalledWith(0);
  viewport.dispose();
});
test('Android native keyboard pixels use the same CSS coordinate system as measured fields; iOS and H5 heights are retained', () => {
  expect(keyboardHeightInCssPixels(837, 'Android', 3)).toBe(279);
  expect(keyboardHeightInCssPixels(279, 'iOS', 3)).toBe(279);
  expect(keyboardHeightInCssPixels(279, 'Android', 3, true)).toBe(279);
  expect(keyboardHeightInCssPixels(0, 'Android', 3)).toBe(0);
  expect(keyboardHeightInCssPixels(279, 'Android', 0)).toBe(279);
});
function fixture() {
  rstest.useFakeTimers();
  let offset = 200;
  const scroll = rstest.fn((next: number) => { offset = next; });
  const inset = rstest.fn();
  const field = rstest.fn(async (_input: string) => ({ top: 650, bottom: 690 }));
  const viewport = createKeyboardViewport<string>({
    field, viewport: async () => ({ top: 100, bottom: 760 }), offset: async () => offset,
    screenHeight: () => 800, scroll, inset,
  });
  return { viewport, scroll, inset, field };
}
test('only the obscured distance is scrolled; hiding the keyboard restores the original content offset', async () => {
  const f = fixture();
  f.viewport.onFocus('input');
  f.viewport.onKeyboardHeightChange({ height: 300 });
  await settle();
  expect(f.inset).toHaveBeenLastCalledWith(300);
  expect(f.scroll).toHaveBeenLastCalledWith(402);
  f.viewport.onKeyboardHeightChange({ height: 0 });
  await settle();
  expect(f.scroll).toHaveBeenLastCalledWith(200);
  expect(f.inset).toHaveBeenLastCalledWith(0);
  f.viewport.dispose();
});
test('visible fields do not jump; multiline input growth is checked again while the keyboard remains open', async () => {
  const f = fixture();
  f.field.mockResolvedValueOnce({ top: 200, bottom: 250 });
  f.viewport.onFocus('textarea'); f.viewport.onKeyboardHeightChange({ height: 300 });
  await settle(); expect(f.scroll).not.toHaveBeenCalled();
  f.viewport.onInput('textarea'); await settle();
  expect(f.scroll).toHaveBeenLastCalledWith(402);
  f.viewport.dispose();
});
test('a late measurement for an older focus cannot scroll a newer field or a disposed page', async () => {
  const f = fixture();
  let resolve!: (rect: { top: number; bottom: number }) => void;
  f.field.mockImplementationOnce(() => new Promise(done => { resolve = done; }));
  f.viewport.onFocus('old'); f.viewport.onKeyboardHeightChange({ height: 300 });
  await settle();
  f.field.mockResolvedValueOnce({ top: 200, bottom: 250 });
  f.viewport.onFocus('new'); await settle();
  resolve({ top: 700, bottom: 740 }); await Promise.resolve();
  expect(f.scroll).not.toHaveBeenCalled();
  f.viewport.onInput('new'); f.viewport.dispose(); await settle();
  expect(f.scroll).not.toHaveBeenCalled();
});
test('invalid heights and inactive scopes cannot claim keyboard space; oversized fields align within their viewport', () => {
  const f = fixture(); f.viewport.onKeyboardHeightChange({ height: 300 });
  expect(f.inset).not.toHaveBeenCalled();
  f.viewport.onFocus('input'); f.viewport.onKeyboardHeightChange({ height: NaN });
  expect(f.inset).not.toHaveBeenCalled();
  expect(keyboardScrollOffset({ top: 400, bottom: 1000 }, { top: 100, bottom: 500 })).toBe(288);
  expect(keyboardScrollOffset({ top: 400, bottom: 500 }, { top: 600, bottom: 500 })).toBe(0);
  f.viewport.dispose();
});
