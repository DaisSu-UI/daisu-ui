/** One store per keyboard scope; ownership prevents hidden fields publishing stale heights. */
export function createKeyboardStore() {
    let height = 0;
    let owner;
    const listeners = new Set();
    const publish = (next) => {
        if (!Number.isFinite(next) || next < 0 || next === height)
            return;
        height = next;
        listeners.forEach(listener => listener(height));
    };
    return {
        getHeight: () => height,
        claim(id) { owner = id; },
        publish(id, next) { if (id === owner)
            publish(next); },
        release(id) { if (id === owner) {
            owner = undefined;
            publish(0);
        } },
        reset() { publish(0); },
        subscribe(listener) {
            listeners.add(listener);
            return () => { listeners.delete(listener); };
        },
    };
}
