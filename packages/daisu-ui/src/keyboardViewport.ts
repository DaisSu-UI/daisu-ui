export type KeyboardRect = { top: number; bottom: number };
/** Keep a overlay viewport's frame fixed; only the part above the keyboard remains scrollable. */
export function keyboardOverlayLayout(frame: KeyboardRect, screenHeight: number, keyboardHeight: number) {
  const height = Math.max(0, frame.bottom - frame.top);
  const visible = Math.max(0, Math.min(height, screenHeight - keyboardHeight - frame.top));
  return { height, visible, covered: height - visible };
}
/** Android's input event reports physical pixels; layout methods return CSS pixels. */
export function keyboardHeightInCssPixels(height: number, platform: string, ratio = 1, browser = false) {
  if (!Number.isFinite(height) || height < 0) return 0;
  return !browser && platform === 'Android' && Number.isFinite(ratio) && ratio > 0 ? height / ratio : height;
}
export function keyboardScrollOffset(field: KeyboardRect, viewport: KeyboardRect) {
  const top = viewport.top + 12, bottom = viewport.bottom - 12;
  if (bottom <= top) return 0;
  if (field.bottom - field.top > bottom - top) return field.top - top;
  if (field.bottom > bottom) return field.bottom - bottom;
  if (field.top < top) return field.top - top;
  return 0;
}

/** Keeps keyboard motion inside a scroll viewport; late native measurements cannot move a newer focus. */
export function createKeyboardViewport<T>(port: {
  field: (input: T) => Promise<KeyboardRect>;
  viewport: () => Promise<KeyboardRect>;
  offset: () => Promise<number>;
  screenHeight: () => number;
  scroll: (offset: number) => void;
  inset: (height: number) => void;
}) {
  let active: T | null = null, height = 0, generation = 0, disposed = false;
  let saved: { offset?: number; pending: Promise<void> } | null = null;
  let timer: ReturnType<typeof setTimeout> | undefined;
  const schedule = () => {
    const ticket = ++generation;
    clearTimeout(timer);
    if (!active || !height || disposed) return;
    const input = active, session = saved;
    timer = setTimeout(() => {
      void (async () => {
        await session?.pending;
        const [field, viewport, offset] = await Promise.all([port.field(input), port.viewport(), port.offset()]);
        if (disposed || ticket !== generation || input !== active || !height) return;
        const bottom = Math.min(viewport.bottom, port.screenHeight() - height);
        const delta = keyboardScrollOffset(field, { top: viewport.top, bottom });
        if (Number.isFinite(delta) && Math.abs(delta) > 1) port.scroll(Math.max(0, offset + delta));
      })().catch(() => { /* A hidden or detached viewport has nothing to scroll. */ });
    }, 32);
  };
  const setHeight = (next: number) => {
    if (disposed || !Number.isFinite(next) || next < 0) return;
    if (next === height) return;
    if (next > 0 && !active) return;
    height = next;
    port.inset(next);
    if (next > 0) { schedule(); return; }
    const previous = saved, ticket = ++generation;
    saved = null;
    clearTimeout(timer);
    timer = setTimeout(() => {
      void previous?.pending.then(() => {
        if (!disposed && ticket === generation && previous.offset !== undefined) port.scroll(previous.offset);
      });
    }, 32);
  };
  return {
    onFocus(input: T) {
      'background only';
      if (disposed) return;
      active = input;
      if (!saved) {
        const session = { offset: undefined as number | undefined, pending: Promise.resolve() };
        saved = session;
        session.pending = port.offset().then(value => { if (Number.isFinite(value)) session.offset = value; }).catch(() => {});
      }
      schedule();
    },
    onBlur(input: T) {
      'background only';
      if (active === input) { active = null; ++generation; clearTimeout(timer); }
    },
    onInput(input: T) { 'background only'; if (active === input) schedule(); },
    onKeyboardHeightChange(event: { height: number }) { 'background only'; setHeight(event.height); },
    hide() { 'background only'; setHeight(0); },
    dispose() { 'background only'; disposed = true; ++generation; clearTimeout(timer); if (height) port.inset(0); },
  };
}
