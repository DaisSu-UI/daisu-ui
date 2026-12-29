type Encoding = {
    data: string;
    text?: string;
    options?: {
        height?: number;
    };
};
export declare const barCodeFormats: readonly ["auto", "CODE128", "CODE128A", "CODE128B", "CODE128C", "EAN13", "EAN8", "UPC", "UPCE", "CODE39", "ITF14", "MSI", "MSI10", "MSI11", "MSI1010", "MSI1110", "pharmacode", "codabar"];
export type BarCodeFormat = typeof barCodeFormats[number];
export type BarCodeOptions = {
    value?: string | number;
    format?: BarCodeFormat;
    width?: number;
    height?: number;
    text?: string;
    font?: string;
    fontSize?: number;
    fontOptions?: '' | 'bold' | 'italic' | 'bold italic';
    textMargin?: number;
    background?: string;
    lineColor?: string;
    margin?: number;
    marginTop?: number;
    marginBottom?: number;
    marginLeft?: number;
    marginRight?: number;
    displayValue?: boolean;
    textAlign?: 'left' | 'center' | 'right';
    textPosition?: 'top' | 'bottom';
};
export declare function encodeBarCode(props: BarCodeOptions): {
    options: Required<Omit<BarCodeOptions, "value">> & {
        value?: string | number;
    };
    encodings: never[];
    empty: boolean;
    valid?: undefined;
    error?: undefined;
} | {
    options: Required<Omit<BarCodeOptions, "value">> & {
        value?: string | number;
    };
    encodings: Encoding[];
    valid: true;
    empty: boolean;
    error?: undefined;
} | {
    options: Required<Omit<BarCodeOptions, "value">> & {
        value?: string | number;
    };
    encodings: never[];
    valid: boolean | undefined;
    empty: boolean;
    error: Error;
};
export type BarCodeEncoding = ReturnType<typeof encodeBarCode>;
export declare function barCodeLayout(encoded: BarCodeEncoding, measured?: Readonly<Record<string, number>>): {
    svg: string;
    texts: never[];
    error: Error | undefined;
    barSvg?: undefined;
    fontSize?: undefined;
    barHeight?: undefined;
    textY?: undefined;
    segmented?: undefined;
} | {
    svg: string;
    barSvg: string;
    texts: {
        text: string;
        x: number;
        width: number;
    }[];
    fontSize: number;
    barHeight: number;
    textY: number;
    segmented: boolean;
    error?: undefined;
};
export {};
