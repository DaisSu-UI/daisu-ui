import { ImgCropperRoot } from './primitives/ImgCropper.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';
import { Overlay } from './Overlay.js';
import { ImageEditor } from './ImageEditor.js';
import type { ImageEditorAdapter } from './imageEditorAdapter.js';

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
  /** auto selects browser Canvas or the App adapter. native is an alias for app. */
  mode?: 'auto' | 'browser' | 'app' | 'native' | 'none';
  adapter?: ImageEditorAdapter | null;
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

/** Avatar cropper. Browser host registers Canvas; App shares the ImageEditor engine. */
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
          appEditor,
        }) => (
          mode === 'app' ? <ImageEditor ref={appEditor} show={visible && !error} src={config.imgSrc}
            mode="app" adapter={props.adapter} aspectRatio={config.aspectRatio} cropOnly
            rootPortal={rootPortal} zIndex={zIndex} topInset={inset} maxScale={config.maxScale}
            exportScale={config.exportScale} quality={config.quality} fileType={config.fileType}
            disabledRotate={config.disabledRotate} confirmButtonText={config.confirmButtonText}
            cancelButtonText={config.cancelButtonText} className={className} style={style}
            onConfirm={result => { 'background only';
              if (!state.current.visible || closing.current) return;
              closing.current = true;
              try { state.current.onConfirm?.(result); } finally { change(false); }
            }} onCancel={cancel} onImgLoaded={props.onImgLoaded}
            onError={event => { 'background only';
              if (event.phase === 'prepare') props.onImgLoadError?.({ err: event.message });
              props.onError?.(event);
            }} /> :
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
