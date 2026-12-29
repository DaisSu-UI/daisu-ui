/** Pure color helpers shared by theme construction and SVG rendering. */
export declare function resolveThemeColor(value: string, tokens: Record<string, string>, seen?: Set<string>): string | undefined;
export type ColorChannels = readonly [number, number, number];
export declare function colorChannels(value: string): ColorChannels | undefined;
export declare function colorHex(value: ColorChannels): string;
export declare function mixColor(foreground: ColorChannels, background: ColorChannels, alpha: number): ColorChannels;
export declare function colorContrast(foreground: ColorChannels, background: ColorChannels): number;
export declare function onColor(background: ColorChannels): string;
/** Keep the original hue while adjusting luminance to meet the body text contrast. */
export declare function readableTone(base: ColorChannels, backgrounds: readonly ColorChannels[]): string;
