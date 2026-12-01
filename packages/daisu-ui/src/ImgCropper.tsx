import { ImgCropperRoot } from './primitives/ImgCropper.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';
import { Overlay } from './Overlay.js';

import type { ImgCropperResult, ImgCropperSignal } from './imgCropperModel.js';
export type { ImgCropperResult } from './imgCropperModel.js';
export type BrowserCropperProps = StandardProps & {
  'cropper-config': string;
  ref?: { current: NodesRef | null };
  bindcropperevent?: (event: { detail: ImgCropperSignal }) => void;
};
declare module '@lynx-js/types' {
  interface IntrinsicElements {
    'daisu-img-cropper': BrowserCropperProps;
  }
}
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'daisu-img-cropper': BrowserCropperProps;
    }
  }
}
export type ImgCropperProps = {
  show?: boolean;
  onShowChange?: (show: boolean) => void;
  imgSrc?: string;
  imgWidth?: number | string;
  imgHeight?: number | string;
  aspectRatio?: string;
  disabledRotate?: boolean;
  exportScale?: number;
  maxScale?: number;
  quality?: number;
  fileType?: 'png' | 'jpg' | 'jpeg';
  cancelButtonText?: string;
  confirmButtonText?: string;
  autoChoose?: boolean;
  mode?: 'browser' | 'none';
  rootPortal?: boolean;
  topInset?: number;
  zIndex?: number;
  onConfirm?: (result: ImgCropperResult) => void;
  onCancel?: () => void;
  onImgLoaded?: (event: { res: { width: number; height: number } }) => void;
  onImgLoadError?: (event: { err: string }) => void;
  onError?: (error: { message: string; phase?: string }) => void;
  className?: string;
  style?: CSSProperties;
};
export type ImgCropperRef = {
  open: (src?: string) => boolean;
  close: () => void;
  chooseImage: () => boolean;
  confirm: () => boolean;
  setRotate: (deg: number) => boolean;
  resetImg: () => boolean;
  revertIsAnimation: (animation: boolean) => boolean;
  downloadResult: (url: string) => boolean;
  revokeResult: (url: string) => void;
};

/** Browser canvas editor. The browser host must call registerImgCropper(). */
export const ImgCropper = forwardRef<ImgCropperRef, ImgCropperProps>(
  function ImgCropper(props, ref) {
    return (
      <ImgCropperRoot
        {...props}
        ref={ref}
        render={({
          visible,
          mode,
          error,
          rootPortal,
          zIndex,
          inset,
          node,
          className,
          style,
          config,
          state,
          closing,
          change,
          cancel,
          localeText,
        }) => (
          <Overlay
            show={visible && mode === 'browser' && !error}
            rootPortal={rootPortal}
            duration={0}
            zIndex={zIndex}
            style={{ top: `${inset}px`, backgroundColor: '#000' }}
            lockScroll
          >
            {mode === 'browser' ? (
              <daisu-img-cropper
                ref={node}
                className={`ui-img-cropper ${className}`}
                style={style}
                cropper-config={JSON.stringify(config)}
                bindcropperevent={({ detail: event }: { detail: ImgCropperSignal }) => {
                  'background only';
                  if (!state.current.visible || closing.current) return;
                  if (event.kind === 'confirm' && event.result) {
                    closing.current = true;
                    try {
                      state.current.onConfirm?.(event.result);
                    } finally {
                      change(false);
                    }
                  } else if (event.kind === 'cancel') cancel();
                  else if (event.kind === 'loaded')
                    state.current.onImgLoaded?.({
                      res: { width: event.width || 0, height: event.height || 0 },
                    });
                  else if (event.kind === 'error') {
                    if (event.phase !== 'export')
                      state.current.onImgLoadError?.({
                        err: event.message || localeText('cropper.failed'),
                      });
                    state.current.onError?.({
                      message: event.message || localeText('cropper.failed'),
                      phase: event.phase,
                    });
                  }
                }}
              />
            ) : null}
          </Overlay>
        )}
      />
    );
  },
);
