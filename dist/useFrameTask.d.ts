/** Coalesce background render work while callers retain every input sample. */
export declare function useFrameTask(callback: () => void, delay?: number): {
    schedule: () => void;
    cancel: () => void;
};
