export type QrCodeOptions = {
    text?: string;
    size?: number;
    correctLevel?: 'L' | 'M' | 'Q' | 'H';
    colorDark?: string;
    colorLight?: string;
    margin?: number;
    logo?: string;
    logoWidth?: number;
    logoHeight?: number;
    logoBackgroundColor?: string;
    logoRadius?: number;
    logoBorderColor?: string;
    logoBorderWidth?: number;
    dotType?: 'square' | 'dots' | 'rounded' | 'liquid';
    dotScale?: number;
    enableGradient?: boolean;
    gradientColor?: string;
    gradientColors?: string[];
    gradientDirection?: 'diagonal' | 'horizontal' | 'vertical' | number;
    backgroundImage?: string;
};
export declare const qrEscape: (s: string) => string;
export declare function qrCodeMatrix(text: string, level?: QrCodeOptions['correctLevel']): boolean[][];
export declare function qrCodeLayout(matrix: boolean[][], options: QrCodeOptions): {
    svg: string;
    codeSvg: string;
    logo: {
        x: number;
        y: number;
        width: number;
        height: number;
        radius: number;
    };
    options: Required<QrCodeOptions>;
};
