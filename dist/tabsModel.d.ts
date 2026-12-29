export type TabsValue = string | number;
export type TabsIdentity = {
    name?: TabsValue;
    disabled?: boolean;
};
export declare function tabsIndex(items: readonly TabsIdentity[], value: TabsValue | undefined): number;
export declare function nextTab(items: readonly TabsIdentity[], index: number, direction: number): number;
