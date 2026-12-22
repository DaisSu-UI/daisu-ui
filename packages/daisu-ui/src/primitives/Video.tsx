import { useElementBackend } from '../useElementBackend.js';
import type { ElementBackend, ElementMode } from '../nativeElementBackend.js';
import type { StandardProps } from '@lynx-js/types';
import type { VideoProps } from '../Video.js';
import type { VideoSignal } from '../nativeElementModel.js';
import { playableVideoUrl } from '../nativeElementModel.js';
import { createViewPart, createTextPart } from './parts.js';
export type NativeVideoProps = StandardProps & { 'video-config': string; bindvideoevent?: (event: { detail: VideoSignal }) => void };
declare module '@lynx-js/types' { interface IntrinsicElements { 'daisu-video': NativeVideoProps } }
declare global { namespace JSX { interface IntrinsicElements { 'daisu-video': NativeVideoProps } } }
export function useVideoBackend(requested?: ElementMode) {
  const official = useElementBackend('video') === 'native';
  const legacy = useElementBackend('daisu-video', requested);
  const mode = official && (!requested || requested === 'auto') ? 'native' : legacy;
  return { mode, official: official && mode === 'native' } as const;
}
export function VideoRoot({ render, ...props }: VideoProps & { render: (state: { mode: ElementBackend; config: string; src: string; valid: boolean; official: boolean; handleEvent: (event: { detail: VideoSignal }) => void }) => import('@lynx-js/react').ReactNode }) {
  const { mode, official } = useVideoBackend(props.mode);
  const src = playableVideoUrl(props.src, mode === 'browser');
  const config = JSON.stringify({ src, poster: playableVideoUrl(props.poster ?? '', mode === 'browser'), title: props.title ?? '', escapeClosable: !!props.onEscape, autoplay: props.autoplay === true, loop: props.loop === true, muted: props.muted === true, controls: props.controls !== false, paused: props.paused ?? !props.autoplay,
    seekTime: Number.isFinite(props.seekTime) ? Math.max(0, props.seekTime!) : null, seekToken: props.seekToken ?? 0 });
  const handleEvent = ({ detail }: { detail: VideoSignal }) => {
    'background only';
    if (!detail || typeof detail !== 'object') return;
    if (detail.type === 'escape') props.onEscape?.();
    props.onEvent?.(detail);
    if (detail.type === 'error') props.onError?.(detail);
  };
  return render({ config, src, valid: !!src, handleEvent, mode, official });
}
export function VideoSurface(props: NativeVideoProps) { return <daisu-video {...props} />; }
export const VideoFrame = createViewPart('VideoFrame');
export const VideoFallback = createTextPart('VideoFallback');
