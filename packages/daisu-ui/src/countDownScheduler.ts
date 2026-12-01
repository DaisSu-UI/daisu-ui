// One background timer publishes all active millisecond counters together, so
// their callbacks run in the same turn; ReactLynx may still commit each separately.
type Frame = () => number | undefined;
const frames = new Set<Frame>();
let timer: ReturnType<typeof setTimeout> | undefined;
let due = 0;
let flushing = false;

function schedule(delay: number) {
  "background only";
  const next = Date.now() + Math.max(1, delay);
  if (timer !== undefined && due <= next) return;
  clearTimeout(timer);
  due = next;
  timer = setTimeout(flush, Math.max(1, next - Date.now()));
}

function flush() {
  "background only";
  timer = undefined;
  flushing = true;
  let delay = 16;
  try {
    for (const frame of [...frames]) {
      if (!frames.has(frame)) continue;
      const next = frame();
      if (next === undefined) frames.delete(frame);
      else delay = Math.min(delay, next);
    }
  } finally {
    flushing = false;
    if (frames.size) schedule(delay);
  }
}

export function scheduleCountDownFrame(frame: Frame, delay: number) {
  "background only";
  frames.add(frame);
  if (!flushing) schedule(delay);
  return () => {
    "background only";
    frames.delete(frame);
    if (!frames.size) {
      clearTimeout(timer);
      timer = undefined;
    }
  };
}
