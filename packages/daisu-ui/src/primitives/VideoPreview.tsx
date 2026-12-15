import { useMotionDuration } from '../configContext.js';
import { createViewPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { playableVideoUrl } from '../nativeElementModel.js';
import { useElementBackend } from '../useElementBackend.js';
import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
import type { VideoPreviewProps, VideoPreviewOptions, VideoPreviewRef } from '../VideoPreview.js';

function useVideoPreviewController(
  { show, onShowChange, options, requestKey = 0, mode: requestedMode, mediaMode, rootPortal = false, duration: durationProp, onError, className = '', style, ...defaults }: VideoPreviewProps,
  ref: Ref<VideoPreviewRef>,
) {
  const defaultDuration = useMotionDuration('videoPreview');
  const duration = durationProp ?? defaultDuration;
  const { t: localeText } = useLocale();
  const mode = useElementBackend('daisu-video', requestedMode ?? mediaMode);
  const [innerShow, setInnerShow] = useState(false);
  const [imperative, setImperative] = useState<Partial<VideoPreviewOptions>>({});
  const [revision, setRevision] = useState(0);
  const [dismissed, setDismissed] = useState(false);
  const imperativeRequest = useRef(requestKey);
  const settings = { ...defaults, ...(imperativeRequest.current === requestKey && Object.keys(imperative).length ? imperative : options) };
  const visible = show ?? innerShow;
  const src = playableVideoUrl(settings.url || '', mode === 'browser');
  const active = visible && !dismissed && mode !== 'none' && !!src;
  const closing = useRef(false);
  const state = useRef({ visible, settings, onShowChange, onError, mode, requestKey });
  state.current = { visible, settings, onShowChange, onError, mode, requestKey };
  const close = () => {
    'background only';
    if (!state.current.visible || closing.current) return;
    closing.current = true;
    // 即使受控调用方未立即隐藏，也卸载播放器，停止声音并释放媒体资源。
    setDismissed(true);
    setInnerShow(false);
    state.current.onShowChange?.(false);
  };
  useImperativeHandle(ref, () => ({
    open(video) {
      'background only';
      const current = state.current;
      if (current.mode === 'none' || !playableVideoUrl(video.url, current.mode === 'browser')) {
        current.onError?.({ src: video.url, message: localeText(current.mode === 'none' ? 'media.videoUnsupported' : 'media.invalidVideo') });
        return false;
      }
      imperativeRequest.current = current.requestKey;
      setImperative(video);
      setRevision(value => value + 1);
      closing.current = false;
      setDismissed(false);
      setInnerShow(true);
      current.onShowChange?.(true);
      return true;
    },
    close,
  }), [localeText]);
  useEffect(() => { closing.current = false; setDismissed(false); }, [visible, requestKey]);
  useEffect(() => {
    if (!active) return;
    const session = state.current.settings;
    session.onOpen?.();
    return () => session.onClose?.();
  }, [active, requestKey, revision, src]);
  useEffect(() => {
    if (visible && !dismissed && (mode === 'none' || !src)) state.current.onError?.({
      src: settings.url || '', message: localeText(mode === 'none' ? 'media.videoUnsupported' : 'media.invalidVideo'),
    });
  }, [visible, dismissed, mode, src, settings.url, localeText]);
  return { active, rootPortal, duration, close, settings, className, style, requestKey, revision, mode, src, state, localeText } as const;
}
export type VideoPreviewRootState = NonNullable<ReturnType<typeof useVideoPreviewController>>;
export type VideoPreviewRootProps = VideoPreviewProps & { render: (state: VideoPreviewRootState) => ReactNode };
/** 无样式的预览状态；媒体播放统一交给 Video。 */
export const VideoPreviewRoot = forwardRef<VideoPreviewRef, VideoPreviewRootProps>(function VideoPreviewRoot({ render, ...props }, ref) {
  const state = useVideoPreviewController(props, ref);
  return <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>;
});
export const VideoPreviewStage = createViewPart('VideoPreviewStage');
