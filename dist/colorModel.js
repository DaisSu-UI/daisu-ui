/** Pure color helpers shared by theme construction and SVG rendering. */
export function resolveThemeColor(value, tokens, seen = new Set()) {
    value = value.trim();
    const match = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]*))?\)$/.exec(value);
    if (!match)
        return !value || value === 'currentColor' ? undefined : value;
    const [, name, fallback] = match;
    if (seen.has(name))
        return undefined;
    const next = new Set(seen).add(name);
    return (tokens[name] ? resolveThemeColor(tokens[name], tokens, next) : undefined)
        ?? (fallback ? resolveThemeColor(fallback.trim(), tokens, next) : undefined);
}
export function colorChannels(value) {
    let hex = value.trim().replace(/^#/, '');
    if (value.startsWith('#') && /^[0-9a-f]{3,8}$/i.test(hex) && [3, 4, 6, 8].includes(hex.length)) {
        if (hex.length < 5)
            hex = hex.split('').map(channel => channel + channel).join('');
        return [0, 2, 4].map(index => Number.parseInt(hex.slice(index, index + 2), 16));
    }
    const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*[\d.]+)?\s*\)$/.exec(value);
    if (rgb)
        return [1, 2, 3].map(index => Math.min(255, Number(rgb[index])));
    return value === 'white' ? [255, 255, 255] : value === 'black' ? [0, 0, 0] : undefined;
}
export function colorHex(value) {
    return '#' + value.map(channel => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, '0')).join('');
}
export function mixColor(foreground, background, alpha) {
    return foreground.map((channel, index) => Math.round(channel * alpha + background[index] * (1 - alpha)));
}
function luminance(color) {
    const linear = color.map(channel => {
        const value = channel / 255;
        return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
    });
    return linear[0] * 0.2126 + linear[1] * 0.7152 + linear[2] * 0.0722;
}
export function colorContrast(foreground, background) {
    const first = luminance(foreground), second = luminance(background);
    return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
export function onColor(background) {
    return colorContrast([0, 0, 0], background) >= colorContrast([255, 255, 255], background) ? '#000000' : '#ffffff';
}
/** Keep the original hue while adjusting luminance to meet the body text contrast. */
export function readableTone(base, backgrounds) {
    for (let step = 0; step <= 255; step++) {
        for (const target of [[0, 0, 0], [255, 255, 255]]) {
            const candidate = mixColor(target, base, step / 255);
            if (backgrounds.every(background => colorContrast(candidate, background) > 4.5))
                return colorHex(candidate);
        }
    }
    return onColor(backgrounds[0]);
}
