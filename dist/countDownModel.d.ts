export type TimeData = {
    total: number;
    days: number;
    hours: number;
    minutes: number;
    seconds: number;
    milliseconds: number;
};
export declare const countDownTime: (time: number) => number;
export declare function parseCountDown(time: number): TimeData;
export declare function formatCountDown(format: string, data: TimeData): string;
