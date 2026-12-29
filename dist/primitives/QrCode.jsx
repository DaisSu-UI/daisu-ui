import { createViewPart, createImagePart, createSvgPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useRef } from '@lynx-js/react';
import { qrCodeLayout, qrCodeMatrix } from '../qrCodeModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useQrCodeController({ exportMode = 'svg', className = '', style, onClick, onError, ...options }, ref) {
    const { t: localeText } = useLocale();
    const exporter = useRef(null), sequence = useRef(0), pending = useRef(new Map());
    const { text = '', correctLevel = 'H' } = options;
    const encoded = useMemo(() => {
        try {
            return { matrix: qrCodeMatrix(text, correctLevel) };
        }
        catch (error) {
            return { matrix: [], error: error instanceof Error ? error : new Error(String(error)) };
        }
    }, [text, correctLevel]);
    const key = JSON.stringify(options);
    const result = useMemo(() => {
        try {
            return { layout: qrCodeLayout(encoded.matrix, options), error: encoded.error };
        }
        catch (error) {
            return { error: error instanceof Error ? error : new Error(String(error)) };
        }
    }, [encoded, key]);
    useEffect(() => {
        if (result.error)
            onError?.(result.error);
    }, [result]);
    useEffect(() => () => {
        for (const request of pending.current.values()) {
            clearTimeout(request.timer);
            request.reject(new Error('二维码导出已取消'));
        }
        pending.current.clear();
    }, [result, exportMode]);
    useImperativeHandle(ref, () => ({
        getSvg() {
            'background only';
            if (result.error || !text)
                throw result.error ?? new Error('QR content is empty');
            return result.layout.svg;
        },
        async exportImage() {
            'background only';
            if (result.error || !text)
                throw result.error ?? new Error('QR content is empty');
            if (exportMode === 'browser') {
                if (!exporter.current)
                    throw new Error('浏览器二维码导出后端未就绪');
                return new Promise((resolve, reject) => {
                    const id = ++sequence.current;
                    const timer = setTimeout(() => {
                        pending.current.delete(id);
                        reject(new Error('二维码导出超时，请检查浏览器组件注册'));
                    }, 15000);
                    pending.current.set(id, { resolve, reject, timer });
                    exporter
                        .current.invoke({
                        method: 'exportImage',
                        params: { id, svg: result.layout.svg, size: result.layout.options.size },
                    })
                        .exec();
                });
            }
            if ([options.logo, options.backgroundImage].some((src) => src && !src.startsWith('data:image/')))
                throw new Error('包含外部图片的二维码请使用浏览器导出模式，或先将图片转为内嵌位图');
            return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(result.layout.svg)}`;
        },
    }), [result, text, exportMode]);
    const layout = result.error ? undefined : result.layout, o = layout?.options, logo = layout?.logo;
    return {
        className,
        o,
        style,
        onClick,
        text,
        localeText,
        exportMode,
        exporter,
        pending,
        onError,
        layout,
        logo,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const QrCodeRoot = forwardRef(function QrCodeRoot({ render, ...props }, ref) {
    const state = useQrCodeController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const QrCodeFrame = createViewPart('QrCodeFrame');
export const QrCodeSurface = createImagePart('QrCodeSurface');
export const QrCodeSurfaceSvg = createSvgPart('QrCodeSurfaceSvg');
export const QrCodeLogo = createViewPart('QrCodeLogo');
