import { ImgFrame, ImgImage, ImgPlaceholder } from './primitives/Img.js';
import { ImgRoot } from './primitives/Img.js';

import type { ReactNode } from '@lynx-js/react';
import type { BaseEvent, CSSProperties, ImageErrorEvent, ImageLoadEvent } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { imgDimension } from './imgModel.js';
import type { ImgMode } from './imgModel.js';

export type ImgPreview = (url: string) => void | Promise<void>;
export type ImgProps = {
  src?: string;
  previewSrc?: string;
  width?: number | string;
  height?: number | string;
  mode?: ImgMode;
  round?: boolean;
  radius?: number | string;
  showLoading?: boolean;
  showError?: boolean;
  loading?: ReactNode;
  error?: ReactNode;
  enablePreview?: boolean;
  onPreview?: ImgPreview;
  onPreviewError?: (error: Error) => void;
  onClick?: () => void;
  onLoad?: (event: BaseEvent<'load', ImageLoadEvent>) => void;
  onError?: (event: BaseEvent<'error', ImageErrorEvent>) => void;
  alt?: string;
  customImage?: string;
  className?: string;
  style?: CSSProperties;
};

// A source change remounts image state, including when returning to a previously failed URL.

export function Img(props: ImgProps) {
  return (
    <ImgRoot
      {...props}
      render={({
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
      }) => (
        <ImgFrame
          className={`ui-img ${round ? 'ui-img-round' : ''} ui-img-${status} ${className}`}
          style={{
            width: autoWidth === undefined ? imgDimension(width, 320) : `${autoWidth}px`,
            height: autoHeight === undefined ? imgDimension(height, 240) : `${autoHeight}px`,
            ...(radius === undefined ? {} : { borderRadius: imgDimension(radius, 0) }),
            ...style,
          }}
          flatten={false}
          bindlayoutchange={handleImgFrameLayoutchange}
          bindtap={tap}
          accessibility-element={!!alt || enablePreview}
          accessibility-label={alt || localeText('image.label')}
          accessibility-traits={enablePreview ? 'button' : 'image'}
        >
          {src && status !== 'error' ? (
            <ImgImage
              className={`ui-img-image ${customImage}`}
              src={src}
              mode={
                frame?.mode ||
                (mode === 'aspectFit' || mode === 'aspectFill' ? mode : 'scaleToFill')
              }
              style={
                frame
                  ? {
                      width: `${frame.width}px`,
                      height: `${frame.height}px`,
                      left: `${frame.left}px`,
                      top: `${frame.top}px`,
                    }
                  : { width: '100%', height: '100%', left: 0, top: 0 }
              }
              bindload={handleImgImageLoad}
              binderror={handleImgImageError}
            />
          ) : null}
          {status === 'loading' && showLoading ? (
            <ImgPlaceholder className="ui-img-placeholder ui-img-loading-placeholder">
              {loading ?? <Icon name="image" size={32} color="var(--cso-ui-text-placeholder)" />}
            </ImgPlaceholder>
          ) : null}
          {status === 'error' && showError ? (
            <ImgPlaceholder className="ui-img-placeholder ui-img-error-placeholder">
              {error ?? (
                <Icon name="image-failloading" size={32} color="var(--cso-ui-text-placeholder)" />
              )}
            </ImgPlaceholder>
          ) : null}
        </ImgFrame>
      )}
    />
  );
}
