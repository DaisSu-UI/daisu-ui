type Frame = () => number | undefined;
export declare function scheduleCountDownFrame(frame: Frame, delay: number): () => void;
export {};
