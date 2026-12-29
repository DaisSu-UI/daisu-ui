/** Logical CSS pixels. Hosts must update the native viewport separately. */
export type UiEnvironment = {
    screenWidth: number;
    screenHeight: number;
    viewportWidth: number;
    viewportHeight: number;
    /** Status bar overlapping the Lynx viewport, in logical px; 0 for an inset viewport. */
    statusBarHeight?: number;
    fontScale: number;
    /** Host-registered family; empty follows the platform default. */
    fontFamily: string;
    /** Actual scaled sizes, for hosts with nonlinear accessibility scaling. */
    fontSizes: Readonly<Record<string, number>>;
};
export type UiEnvironmentInput = Partial<UiEnvironment>;
export declare const uiEnvironmentEvent = "daisu.environment.changed";
export declare const defaultUiEnvironment: UiEnvironment;
export declare function resolveUiEnvironment(input: unknown, previous?: UiEnvironment): UiEnvironment;
export declare function scaledFontPixels(size: number, environment: UiEnvironment): number;
/** Scale absolute text styles once; relative units already follow their font basis. */
export declare function scaledFontLength(value: string | number | undefined, environment: UiEnvironment): string | undefined;
/** Line boxes use the reference scale, retaining room around nonlinear fonts. */
export declare function scaledLineLength(value: string | number | undefined, environment: UiEnvironment): string | undefined;
export declare function typographyTokens(environment: UiEnvironment): Record<string, string>;
