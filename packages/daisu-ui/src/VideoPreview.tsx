import { VideoPreviewStage } from './primitives/VideoPreview.js';
import { VideoPreviewRoot } from './primitives/VideoPreview.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ElementMode } from './nativeElementBackend.js';
import { Video } from './Video.js';

import { Overlay } from './Overlay.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import type { ButtonEffect, ButtonGlassOptions } from './Button.js';
import { useButtonEffect } from './buttonEffect.js';

export type PreviewVideo = { url: string; poster?: string; title?: string };
export type VideoPreviewOptions = PreviewVideo & {
  buttonEffect?: ButtonEffect;
  buttonGlass?: ButtonGlassOptions;
  closeIconColor?: string;
  zIndex?: number;
  fullScreen?: boolean;
  closePosition?: 'left-top' | 'right-top';
  onOpen?: () => void;
  onClose?: () => void;
};
export type VideoPreviewProps = Partial<VideoPreviewOptions> & {
  show?: boolean;
  onShowChange?: (show: boolean) => void;
  options?: VideoPreviewOptions;
  requestKey?: number;
  mode?: ElementMode;
  /** @deprecated 请使用 mode；保留旧调用的显式后端设置。 */
  mediaMode?: 'browser' | 'none';
  rootPortal?: boolean;
  duration?: number;
  onError?: (error: { src: string; message: string }) => void;
  className?: string;
  style?: CSSProperties;
};
export type VideoPreviewRef = { open: (video: VideoPreviewOptions) => boolean; close: () => void };

export const VideoPreview = forwardRef<VideoPreviewRef, VideoPreviewProps>(
  function VideoPreview(props, ref) {
    const buttonEffect = useButtonEffect(undefined, 'glass');
    return (
      <VideoPreviewRoot
        {...props}
        ref={ref}
        render={({
          active,
          rootPortal,
          duration,
          close,
          settings,
          className,
          style,
          requestKey,
          revision,
          mode,
          src,
          state,
          localeText,
        }) => (
          <Overlay
            show={active}
            rootPortal={rootPortal}
            duration={duration}
            lockScroll
            onTap={close}
            zIndex={settings.zIndex ?? 1000}
            className={`ui-video-preview ${className}`}
            style={style}
          >
            {active ? (
              <VideoPreviewStage className="ui-video-preview-stage">
                <Video
                  key={`${requestKey}:${revision}`}
                  mode={mode}
                  src={src}
                  poster={settings.poster}
                  title={settings.title}
                  controls
                  style={{ height: settings.fullScreen ? '100%' : 'var(--cso-ui-video-preview-video-height, 248px)' }}
                  className={`ui-video-preview-video ${settings.fullScreen ? 'ui-video-preview-fullscreen' : ''}`}
                  onTap={() => {}}
                  onEscape={close}
                  onError={event => {
                    'background only';
                    if (state.current.visible) state.current.onError?.({ src, message: event.message || localeText('media.videoFailed') });
                  }}
                />
              </VideoPreviewStage>
            ) : null}
            <LayerCloseButton
              show={active}
              effect={settings.buttonEffect ?? buttonEffect}
              glass={settings.buttonGlass}
              iconColor={settings.closeIconColor ?? '#fff'}
              className={`ui-layer-close-media ui-video-preview-close ui-video-preview-close-${settings.closePosition ?? 'right-top'}`}
              onClose={close}
              label={localeText('close.videoPreview')}
            />
          </Overlay>
        )}
      />
    );
  },
);
