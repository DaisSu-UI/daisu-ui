export type TextMode = 'text' | 'date' | 'phone' | 'name' | 'price';
/** Display formatting without browser locale dependencies. */
export declare function formatUiText(value: string | number, mode: TextMode, masked?: boolean): string;
