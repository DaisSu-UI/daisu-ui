export type TabbarValue = string | number;
export type TabbarBeforeChange = (value: TabbarValue) => boolean | Promise<boolean>;
/** Only the latest request may commit; false, rejection and disposal cancel it. */
export declare function createTabbarGuard(): {
    cancel(): void;
    request(value: TabbarValue, before: TabbarBeforeChange | undefined, commit: () => void): Promise<void>;
};
export declare function tabbarBadge(value: string | number | undefined, max?: number): string;
