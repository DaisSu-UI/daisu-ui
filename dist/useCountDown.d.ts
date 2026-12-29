import type { TimeData } from "./countDownModel.js";
export type UseCountDownOptions = {
    time?: number;
    millisecond?: boolean;
    onChange?: (current: TimeData) => void;
    onFinish?: () => void;
};
/** Deadline based: slow/background timers do not extend the requested duration. */
export declare function useCountDown(options?: UseCountDownOptions): {
    current: TimeData;
    start: () => void;
    pause: () => void;
    reset: (time?: number) => void;
};
