import { useElementBackend } from '../useElementBackend.js';
import { playableVideoUrl } from '../nativeElementModel.js';
import { createViewPart, createTextPart } from "./parts.jsx";
export function useVideoBackend(requested) {
    const official = useElementBackend('video') === 'native';
    const legacy = useElementBackend('daisu-video', requested);
    const mode = official && (!requested || requested === 'auto') ? 'native' : legacy;
    return { mode, official: official && mode === 'native' };
}
export function VideoRoot({ render, ...props }) {
    const { mode, official } = useVideoBackend(props.mode);
    const src = playableVideoUrl(props.src, mode === 'browser');
    const config = JSON.stringify({ src, poster: playableVideoUrl(props.poster ?? '', mode === 'browser'), title: props.title ?? '', escapeClosable: !!props.onEscape, autoplay: props.autoplay === true, loop: props.loop === true, muted: props.muted === true, controls: props.controls !== false, paused: props.paused ?? !props.autoplay,
        seekTime: Number.isFinite(props.seekTime) ? Math.max(0, props.seekTime) : null, seekToken: props.seekToken ?? 0 });
    const handleEvent = ({ detail }) => {
        'background only';
        if (!detail || typeof detail !== 'object')
            return;
        if (detail.type === 'escape')
            props.onEscape?.();
        props.onEvent?.(detail);
        if (detail.type === 'error')
            props.onError?.(detail);
    };
    return render({ config, src, valid: !!src, handleEvent, mode, official });
}
export function VideoSurface(props) { return <daisu-video {...props}/>; }
export const VideoFrame = createViewPart('VideoFrame');
export const VideoFallback = createTextPart('VideoFallback');
