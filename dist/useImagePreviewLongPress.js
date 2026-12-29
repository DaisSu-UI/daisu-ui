import { useEffect, useRef } from '@lynx-js/react';
import { useDragEvents } from './useDragEvents.js';
function position(event) {
    const point = 'touches' in event ? event.touches[0] : event;
    return point && Number.isFinite(point.clientX) && Number.isFinite(point.clientY)
        ? { x: point.clientX, y: point.clientY } : undefined;
}
/** Web Core does not synthesize longpress; reuse the shared touch/mouse bindings. */
export function useImagePreviewLongPress(enabled, source, onLongPress) {
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    const latest = useRef({ enabled, onLongPress });
    latest.current = { enabled, onLongPress };
    const timer = useRef();
    const origin = useRef();
    const fired = useRef(false);
    const stop = () => {
        'background only';
        clearTimeout(timer.current);
        timer.current = undefined;
        origin.current = undefined;
    };
    const fire = () => {
        'background only';
        if (!latest.current.enabled || fired.current)
            return;
        fired.current = true;
        stop();
        latest.current.onLongPress();
    };
    const events = useDragEvents({
        disabled: !browser || !enabled,
        mode: 'bind',
        onStart: event => {
            'background only';
            stop();
            if ('touches' in event ? event.touches.length !== 1 : event.button !== 0)
                return false;
            origin.current = position(event);
            if (!origin.current)
                return false;
            fired.current = false;
            timer.current = setTimeout(fire, 600);
            return true;
        },
        onMove: event => {
            'background only';
            const next = position(event), start = origin.current;
            if (!next || ('touches' in event && event.touches.length !== 1) ||
                (start && Math.hypot(next.x - start.x, next.y - start.y) > 10))
                stop();
        },
        onEnd: stop,
        onCancel: stop,
    });
    useEffect(() => { stop(); return stop; }, [enabled, source]);
    return {
        ...(browser ? events : {}),
        ...(browser ? { bindtouchstart: (event) => {
                'background only';
                if (event.touches.length !== 1)
                    stop();
                events.bindtouchstart?.(event);
            } } : {}),
        bindlongpress: () => {
            'background only';
            if (browser)
                fire();
            else if (latest.current.enabled)
                latest.current.onLongPress();
        },
    };
}
