/** Motion needs a clock even when the host exposes only Lynx performance APIs. */
export function ensureMotionRuntime() {
  'main thread';
  const host = globalThis as unknown as {
    performance?: { now?: () => number; timeOrigin?: number };
  };
  const clock = host.performance ?? (host.performance = {});
  if (typeof clock.now !== 'function') {
    const origin = clock.timeOrigin ?? Date.now();
    clock.now = () => Date.now() - origin;
  }
}
