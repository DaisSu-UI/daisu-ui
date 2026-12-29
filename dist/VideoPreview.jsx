import { VideoPreviewStage } from "./primitives/VideoPreview.jsx";
import { VideoPreviewRoot } from "./primitives/VideoPreview.jsx";
import { forwardRef } from '@lynx-js/react';
import { Video } from "./Video.jsx";
import { Overlay } from "./Overlay.jsx";
import { LayerCloseButton } from "./LayerCloseButton.jsx";
import { useButtonEffect } from './buttonEffect.js';
export const VideoPreview = forwardRef(function VideoPreview(props, ref) {
    const buttonEffect = useButtonEffect(undefined, 'glass');
    return (<VideoPreviewRoot {...props} ref={ref} render={({ active, rootPortal, duration, close, settings, className, style, requestKey, revision, mode, src, state, localeText, }) => (<Overlay show={active} rootPortal={rootPortal} duration={duration} lockScroll onTap={close} zIndex={settings.zIndex ?? 1000} className={`ui-video-preview ${className}`} style={style}>
            {active ? (<VideoPreviewStage className="ui-video-preview-stage">
                <Video key={`${requestKey}:${revision}`} mode={mode} src={src} poster={settings.poster} title={settings.title} controls style={{ height: settings.fullScreen ? '100%' : 'var(--cso-ui-video-preview-video-height, 248px)' }} className={`ui-video-preview-video ${settings.fullScreen ? 'ui-video-preview-fullscreen' : ''}`} onTap={() => { }} onEscape={close} onError={event => {
                    'background only';
                    if (state.current.visible)
                        state.current.onError?.({ src, message: event.message || localeText('media.videoFailed') });
                }}/>
              </VideoPreviewStage>) : null}
            <LayerCloseButton show={active} effect={settings.buttonEffect ?? buttonEffect} glass={settings.buttonGlass} iconColor={settings.closeIconColor ?? '#fff'} className={`ui-layer-close-media ui-video-preview-close ui-video-preview-close-${settings.closePosition ?? 'right-top'}`} onClose={close} label={localeText('close.videoPreview')}/>
          </Overlay>)}/>);
});
