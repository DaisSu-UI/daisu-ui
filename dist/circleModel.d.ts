export type CircleColor = string | Readonly<Record<string, string>>;
export declare function circleStops(color: CircleColor): {
    offset: number;
    color: string;
}[];
export declare function circleSvg({ value, size, color, layerColor, fill, strokeWidth, strokeLinecap, clockwise }: {
    value: number;
    size: number;
    color: CircleColor;
    layerColor: string;
    fill?: string;
    strokeWidth: number;
    strokeLinecap: 'round' | 'butt' | 'square';
    clockwise: boolean;
}): string;
