export const uiEnvironmentEvent = "daisu.environment.changed";
export const defaultUiEnvironment = {
    screenWidth: 0,
    screenHeight: 0,
    viewportWidth: 0,
    viewportHeight: 0,
    fontScale: 1,
    fontFamily: '',
    fontSizes: {},
};
export function resolveUiEnvironment(input, previous = defaultUiEnvironment) {
    if (!input || typeof input !== "object")
        return previous;
    const source = input;
    const next = { ...previous };
    if (typeof source.fontFamily === 'string' && source.fontFamily.length <= 256 && !/[;{}\n\r]/.test(source.fontFamily)) {
        next.fontFamily = source.fontFamily.trim();
    }
    for (const name of [
        "screenWidth",
        "screenHeight",
        "viewportWidth",
        "viewportHeight",
        "fontScale",
    ]) {
        const value = source[name];
        if (typeof value === "number" && Number.isFinite(value) && value > 0)
            next[name] = value;
    }
    if (typeof source.statusBarHeight === 'number' && Number.isFinite(source.statusBarHeight) && source.statusBarHeight >= 0)
        next.statusBarHeight = source.statusBarHeight;
    if (source.fontSizes && typeof source.fontSizes === "object") {
        next.fontSizes = Object.fromEntries(Object.entries(source.fontSizes).filter(([key, value]) => Number(key) > 0 &&
            typeof value === "number" &&
            Number.isFinite(value) &&
            value > 0));
    }
    else if (next.fontScale !== previous.fontScale)
        next.fontSizes = {};
    return JSON.stringify(next) === JSON.stringify(previous) ? previous : next;
}
export function scaledFontPixels(size, environment) {
    return environment.fontSizes[String(size)] ?? size * environment.fontScale;
}
/** Scale absolute text styles once; relative units already follow their font basis. */
export function scaledFontLength(value, environment) {
    if (value === undefined)
        return undefined;
    const pixels = typeof value === "number"
        ? value
        : /^\d+(?:\.\d+)?px$/.test(value)
            ? Number.parseFloat(value)
            : undefined;
    return pixels === undefined
        ? String(value)
        : `${scaledFontPixels(pixels, environment)}px`;
}
/** Line boxes use the reference scale, retaining room around nonlinear fonts. */
export function scaledLineLength(value, environment) {
    return scaledFontLength(value, { ...environment, fontSizes: {} });
}
export function typographyTokens(environment) {
    const tokens = {};
    tokens['--cso-ui-font-family'] = environment.fontFamily || 'sans-serif';
    // Shared by default CSS typography and text-bearing control dimensions.
    for (const size of [
        8, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 24, 25, 26, 28, 30, 32,
        34, 36, 40, 44, 48, 50, 54, 56, 60, 80, 100,
    ]) {
        tokens[`--cso-ui-font-${size}`] =
            `${scaledFontPixels(size, environment)}px`;
        tokens[`--cso-ui-length-${size}`] = `${size * environment.fontScale}px`;
    }
    return tokens;
}
