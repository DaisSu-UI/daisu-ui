export type ImgMode = 'scaleToFill' | 'aspectFit' | 'aspectFill' | 'widthFix' | 'heightFix' | 'center' | 'top' | 'bottom' | 'left' | 'right' | 'top left' | 'top right' | 'bottom left' | 'bottom right';
export type ImgSize = {
    width: number;
    height: number;
};
export declare function imgFrame(mode: ImgMode, box: ImgSize, natural: ImgSize): {
    width: number;
    height: number;
    left: number;
    top: number;
    mode: "scaleToFill" | "aspectFit" | "aspectFill";
};
export declare function imgDimension(value: number | string | undefined, fallback: number): string;
