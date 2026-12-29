import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';
import type { QrCodeOptions } from './qrCodeModel.js';
export type QrCodeProps = QrCodeOptions & {
    exportMode?: 'svg' | 'browser';
    className?: string;
    style?: CSSProperties;
    onClick?: () => void;
    onError?: (error: Error) => void;
};
export type QrCodeRef = {
    exportImage: () => Promise<string>;
    getSvg: () => string;
};
export type ExportSignal = {
    id: number;
    url?: string;
    error?: string;
};
export type ExportElementProps = StandardProps & {
    ref?: {
        current: NodesRef | null;
    };
    bindqrexport?: (event: {
        detail: ExportSignal;
    }) => void;
};
declare module '@lynx-js/types' {
    interface IntrinsicElements {
        'daisu-qr-export': ExportElementProps;
    }
}
declare global {
    namespace JSX {
        interface IntrinsicElements {
            'daisu-qr-export': ExportElementProps;
        }
    }
}
export declare const QrCode: (props: QrCodeOptions & {
    exportMode?: "svg" | "browser";
    className?: string;
    style?: CSSProperties;
    onClick?: () => void;
    onError?: (error: Error) => void;
} & import("react").RefAttributes<QrCodeRef>) => React.ReactElement | null;
