export declare const KeyboardContext: import("react").Context<{
    getHeight: () => number;
    claim(id: object): void;
    publish(id: object, next: number): void;
    release(id: object): void;
    reset(): void;
    subscribe(listener: (height: number) => void): () => void;
} | undefined>;
