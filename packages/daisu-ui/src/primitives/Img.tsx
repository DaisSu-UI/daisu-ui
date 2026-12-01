import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createImagePart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { imgFrame } from '../imgModel.js';
import type { ImgSize } from '../imgModel.js';

import type { ImgProps } from '../Img.js';
function useImgController({
  src = '',
  previewSrc,
  width,
  height,
  mode = 'scaleToFill',
  round = false,
  radius,
  showLoading = true,
  showError = true,
  loading,
  error,
  enablePreview = false,
  onPreview,
  onPreviewError,
  onClick,
  onLoad,
  onError,
  alt = '',
  customImage = '',
  className = '',
  style,
}: ImgProps) {
  const { t: localeText } = useLocale();

  const [status, setStatus] = useState<'loading' | 'success' | 'error'>('loading');
  const [natural, setNatural] = useState<ImgSize | null>(null),
    [box, setBox] = useState<ImgSize>({ width: 0, height: 0 });
  const active = useRef(true),
    state = useRef(status),
    previewing = useRef(false);
  useEffect(
    () => () => {
      active.current = false;
    },
    [],
  );
  const nativeMode = mode === 'scaleToFill' || mode === 'aspectFit' || mode === 'aspectFill';
  // Native image sizing follows its parent on the main thread. Measuring these
  // modes would send every animated height through the background renderer.
  const frame =
    !nativeMode && natural && box.width > 0 && box.height > 0 ? imgFrame(mode, box, natural) : null;
  const autoHeight =
    mode === 'widthFix' && height === undefined && natural && box.width > 0
      ? Math.round((box.width * natural.height) / natural.width)
      : undefined;
  const autoWidth =
    mode === 'heightFix' && width === undefined && natural && box.height > 0
      ? Math.round((box.height * natural.width) / natural.height)
      : undefined;
  const tap = () => {
    'background only';
    onClick?.();
    if (!enablePreview || state.current !== 'success' || !src || previewing.current) return;
    previewing.current = true;
    void Promise.resolve()
      .then(() => {
        if (!onPreview) throw new Error('请提供图片预览适配器');
        return onPreview(previewSrc || src);
      })
      .catch((reason) => {
        if (active.current)
          onPreviewError?.(reason instanceof Error ? reason : new Error(String(reason)));
      })
      .finally(() => {
        previewing.current = false;
      });
  };

  const handleImgFrameLayoutchange: NonNullable<
    Parameters<typeof ImgFrame>[0]['bindlayoutchange']
  > = (event) => {
    'background only';
    if (nativeMode) return;
    const { width: w, height: h } = event.detail;
    if (Number.isFinite(w) && Number.isFinite(h) && w >= 0 && h >= 0)
      setBox((previous) =>
        previous.width === w && previous.height === h ? previous : { width: w, height: h },
      );
  };
  const handleImgImageLoad: NonNullable<Parameters<typeof ImgImage>[0]['bindload']> = (event) => {
    'background only';
    if (!active.current || state.current !== 'loading') return;
    const { width: w, height: h } = event.detail;
    if (Number.isFinite(w) && Number.isFinite(h) && w > 0 && h > 0)
      setNatural({ width: w, height: h });
    state.current = 'success';
    setStatus('success');
    onLoad?.(event);
  };
  const handleImgImageError: NonNullable<Parameters<typeof ImgImage>[0]['binderror']> = (event) => {
    'background only';
    if (!active.current || state.current !== 'loading') return;
    state.current = 'error';
    setStatus('error');
    onError?.(event);
  };
  return {
    round,
    status,
    className,
    autoWidth,
    width,
    autoHeight,
    height,
    radius,
    style,
    tap,
    alt,
    enablePreview,
    localeText,
    src,
    customImage,
    frame,
    mode,
    showLoading,
    loading,
    showError,
    error,
    handleImgFrameLayoutchange,
    handleImgImageLoad,
    handleImgImageError,
  } as const;
}
export type ImgRootState = NonNullable<ReturnType<typeof useImgController>>;
export type ImgRootProps = ImgProps & { render: (state: ImgRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function ImgRoot(props: ImgRootProps) {
  return <ImgController key={props.src} {...props} />;
}
function ImgController({ render, ...props }: ImgRootProps) {
  const state = useImgController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const ImgFrame = createViewPart('ImgFrame');
export const ImgImage = createImagePart('ImgImage');
export const ImgPlaceholder = createViewPart('ImgPlaceholder');
