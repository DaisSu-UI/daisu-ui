export type SidebarValue = string | number;
export type SidebarBeforeChange = (value: SidebarValue) => boolean | Promise<boolean>;
/** Confirmation is invalidated by another tap, new props or unmounting. */
export declare function createSidebarGuard(): {
    cancel(): void;
    request(value: SidebarValue, before: SidebarBeforeChange | undefined, commit: () => void): Promise<void>;
};
export declare function sidebarBadge(value: string | number | undefined, max?: number): string;
