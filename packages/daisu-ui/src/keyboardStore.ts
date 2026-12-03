/** One store per keyboard scope; ownership prevents hidden fields publishing stale heights. */
export function createKeyboardStore() {
  let height = 0;
  let owner: object | undefined;
  const listeners = new Set<(height: number) => void>();
  const publish = (next: number) => {
    if (!Number.isFinite(next) || next < 0 || next === height) return;
    height = next;
    listeners.forEach(listener => listener(height));
  };
  return {
    getHeight: () => height,
    claim(id: object) { owner = id; },
    publish(id: object, next: number) { if (id === owner) publish(next); },
    release(id: object) { if (id === owner) { owner = undefined; publish(0); } },
    reset() { publish(0); },
    subscribe(listener: (height: number) => void) {
      listeners.add(listener);
      return () => { listeners.delete(listener); };
    },
  };
}
export type KeyboardStore = ReturnType<typeof createKeyboardStore>;
