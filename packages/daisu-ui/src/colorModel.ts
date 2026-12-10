/** Pure color helpers shared by theme construction and SVG rendering. */
export function resolveThemeColor(value: string, tokens: Record<string, string>, seen = new Set<string>()): string | undefined {
  value = value.trim();
  const match = /^var\(\s*(--[\w-]+)\s*(?:,\s*([\s\S]*))?\)$/.exec(value);
  if (!match) return !value || value === 'currentColor' ? undefined : value;
  const [, name, fallback] = match;
  if (seen.has(name!)) return undefined;
  const next = new Set(seen).add(name!);
  return (tokens[name!] ? resolveThemeColor(tokens[name!]!, tokens, next) : undefined)
    ?? (fallback ? resolveThemeColor(fallback.trim(), tokens, next) : undefined);
}

export type ColorChannels = readonly [number, number, number];
export function colorChannels(value: string): ColorChannels | undefined {
  let hex = value.trim().replace(/^#/, '');
  if (value.startsWith('#') && /^[0-9a-f]{3,8}$/i.test(hex) && [3, 4, 6, 8].includes(hex.length)) {
    if (hex.length < 5) hex = hex.split('').map(channel => channel + channel).join('');
    return [0, 2, 4].map(index => Number.parseInt(hex.slice(index, index + 2), 16)) as unknown as ColorChannels;
  }
  const rgb = /^rgba?\(\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)\s*,\s*(\d+(?:\.\d+)?)(?:\s*,\s*[\d.]+)?\s*\)$/.exec(value);
  if (rgb) return [1, 2, 3].map(index => Math.min(255, Number(rgb[index]))) as unknown as ColorChannels;
  return value === 'white' ? [255, 255, 255] : value === 'black' ? [0, 0, 0] : undefined;
}
export function colorHex(value: ColorChannels): string {
  return '#' + value.map(channel => Math.max(0, Math.min(255, Math.round(channel))).toString(16).padStart(2, '0')).join('');
}
export function mixColor(foreground: ColorChannels, background: ColorChannels, alpha: number): ColorChannels {
  return foreground.map((channel, index) => Math.round(channel * alpha + background[index]! * (1 - alpha))) as unknown as ColorChannels;
}
function luminance(color: ColorChannels): number {
  const linear = color.map(channel => {
    const value = channel / 255;
    return value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return linear[0]! * 0.2126 + linear[1]! * 0.7152 + linear[2]! * 0.0722;
}
export function colorContrast(foreground: ColorChannels, background: ColorChannels): number {
  const first = luminance(foreground), second = luminance(background);
  return (Math.max(first, second) + 0.05) / (Math.min(first, second) + 0.05);
}
export function onColor(background: ColorChannels): string {
  return colorContrast([0, 0, 0], background) >= colorContrast([255, 255, 255], background) ? '#000000' : '#ffffff';
}
/** Keep the original hue while adjusting luminance to meet the body text contrast. */
export function readableTone(base: ColorChannels, backgrounds: readonly ColorChannels[]): string {
  for (let step = 0; step <= 255; step++) {
    for (const target of [[0, 0, 0], [255, 255, 255]] as const) {
      const candidate = mixColor(target, base, step / 255);
      if (backgrounds.every(background => colorContrast(candidate, background) > 4.5)) return colorHex(candidate);
    }
  }
  return onColor(backgrounds[0]!);
}
