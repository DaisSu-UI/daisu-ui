import { useRef, useState } from '@lynx-js/react';
import { useDragEvents } from './useDragEvents.js';
function point(event) {
    'background only';
    const pointer = 'touches' in event ? (event.touches[0] ?? event.changedTouches[0]) : event;
    if (!pointer)
        return;
    const x = pointer.clientX ?? pointer.pageX;
    const y = pointer.clientY ?? pointer.pageY;
    if (Number.isFinite(x) && Number.isFinite(y))
        return { x, y };
}
/** Keep selection unchanged during a horizontal drag and commit it on release. */
export function useHorizontalDrag(enabled, min, max, onCommit) {
    const start = useRef();
    const axis = useRef();
    const blockTapUntil = useRef(0);
    const [offset, setOffset] = useState();
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    const displacement = (event) => {
        'background only';
        const current = point(event);
        if (!start.current || !current)
            return;
        const dx = current.x - start.current.x;
        const dy = current.y - start.current.y;
        if (!axis.current && Math.max(Math.abs(dx), Math.abs(dy)) >= 5) {
            axis.current = Math.abs(dx) > Math.abs(dy) ? 'horizontal' : 'vertical';
        }
        if (axis.current === 'horizontal')
            return Math.max(min, Math.min(max, dx));
    };
    const gestures = useDragEvents({
        mode: 'bind',
        localMouse: browser,
        disabled: !enabled,
        onStart: event => {
            'background only';
            if ('touches' in event && event.touches.length !== 1)
                return false;
            blockTapUntil.current = 0;
            axis.current = undefined;
            start.current = point(event);
            return start.current !== undefined;
        },
        onMove: event => {
            'background only';
            setOffset(displacement(event));
        },
        onEnd: event => {
            'background only';
            const end = displacement(event);
            if (axis.current)
                blockTapUntil.current = Date.now() + 400;
            setOffset(undefined);
            if (enabled && end !== undefined)
                onCommit(end);
        },
        onCancel: () => {
            'background only';
            setOffset(undefined);
        },
    });
    const ignoreTap = () => {
        'background only';
        return Date.now() < blockTapUntil.current;
    };
    return { gestures, offset: enabled ? offset : undefined, ignoreTap };
}
