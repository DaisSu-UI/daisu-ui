/** One store per keyboard scope; ownership prevents hidden fields publishing stale heights. */
export declare function createKeyboardStore(): {
    getHeight: () => number;
    claim(id: object): void;
    publish(id: object, next: number): void;
    release(id: object): void;
    reset(): void;
    subscribe(listener: (height: number) => void): () => void;
};
export type KeyboardStore = ReturnType<typeof createKeyboardStore>;
