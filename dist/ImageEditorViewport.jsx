import { forwardRef, runOnBackground, runOnMainThread, useEffect, useImperativeHandle, useMainThreadRef, useRef } from '@lynx-js/react';
import { imageEditorGeometry, constrainImageEditor, moveImageEditor } from './imageEditorModel.js' with { runtime: 'shared' };
/** Main-thread feedback; only completed gestures cross to React history. */
export const ImageEditorViewport = forwardRef(function ImageEditorViewport({ source, value, disabled, maxScale, resizable = true, onCommit }, ref) {
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    const driver = useMainThreadRef({ source, draft: value, width: 0, height: 0, left: 0, top: 0,
        image: null, frame: null,
        masks: [], gesture: undefined,
        disabled, maxScale, corners: [] });
    const latest = useRef(onCommit);
    latest.current = onCommit;
    const commit = (draft) => {
        'background only';
        latest.current(draft);
    };
    function paint() {
        'main thread';
        const s = driver.current;
        if (!s.width || !s.height)
            return;
        s.draft = constrainImageEditor(s.source, { width: s.width, height: s.height }, s.draft, s.maxScale);
        const g = imageEditorGeometry(s.source, { width: s.width, height: s.height }, s.draft, s.maxScale);
        if (s.image) {
            s.image.setStyleProperty('width', `${s.source.width * g.scale}px`);
            s.image.setStyleProperty('height', `${s.source.height * g.scale}px`);
            s.image.setStyleProperty('left', `${(s.width - s.source.width * g.scale) / 2}px`);
            s.image.setStyleProperty('top', `${(s.height - s.source.height * g.scale) / 2}px`);
            s.image.setStyleProperty('transform', `translate(${g.offsetX}px, ${g.offsetY}px) scale(${s.draft.flipX ? -1 : 1}, ${s.draft.flipY ? -1 : 1}) rotate(${s.draft.rotation}deg)`);
        }
        if (s.frame) {
            s.frame.setStyleProperty('left', `${g.x}px`);
            s.frame.setStyleProperty('top', `${g.y}px`);
            s.frame.setStyleProperty('width', `${g.frame.width}px`);
            s.frame.setStyleProperty('height', `${g.frame.height}px`);
        }
        const rects = [[0, 0, s.width, g.y], [0, g.y + g.frame.height, s.width, g.y],
            [0, g.y, g.x, g.frame.height], [g.x + g.frame.width, g.y, g.x, g.frame.height]];
        for (let i = 0; i < 4; i++) {
            const node = s.masks[i], r = rects[i];
            if (node) {
                node.setStyleProperty('left', `${r[0]}px`);
                node.setStyleProperty('top', `${r[1]}px`);
                node.setStyleProperty('width', `${r[2]}px`);
                node.setStyleProperty('height', `${r[3]}px`);
            }
        }
        for (let i = 0; i < 4; i++) {
            const corner = s.corners[i];
            if (!corner)
                continue;
            corner.setStyleProperty('left', `${g.x + (i % 2 ? g.frame.width : 0) - 18}px`);
            corner.setStyleProperty('top', `${g.y + (i < 2 ? 0 : g.frame.height) - 18}px`);
        }
    }
    function points(event, ended = false) {
        'main thread';
        const s = driver.current;
        if (event.touches)
            return event.touches.filter(p => browser || !ended || !event.changedTouches?.some(c => c.identifier !== undefined && c.identifier === p.identifier))
                .map(p => ({ x: (!browser && Number.isFinite(p.pageX) ? p.pageX : p.clientX) - s.left,
                y: (!browser && Number.isFinite(p.pageY) ? p.pageY : p.clientY) - s.top }));
        return [{ x: (event.clientX ?? event.x ?? 0) - s.left, y: (event.clientY ?? event.y ?? 0) - s.top }];
    }
    function start(event, corner) {
        'main thread';
        const s = driver.current;
        if (s.disabled || !s.width)
            return;
        s.gesture = { points: points(event), start: { ...s.draft }, corner };
    }
    function move(event) {
        'main thread';
        const s = driver.current, gesture = s.gesture;
        if (s.disabled || !gesture)
            return;
        const p = points(event);
        if (p.length !== gesture.points.length) {
            s.gesture = { points: p, start: { ...s.draft }, corner: gesture.corner };
            return;
        }
        s.draft = moveImageEditor(s.source, { width: s.width, height: s.height }, gesture, p, s.maxScale);
        paint();
    }
    function end(event, cancelled = false) {
        'main thread';
        const s = driver.current;
        if (!s.gesture)
            return;
        if (cancelled) {
            s.draft = s.gesture.start;
            s.gesture = undefined;
            paint();
            return;
        }
        const p = event.touches ? points(event, true) : [];
        if (p.length) {
            s.gesture = { points: p, start: { ...s.draft }, corner: s.gesture.corner };
            return;
        }
        s.gesture = undefined;
        runOnBackground(commit)({ ...s.draft });
    }
    useImperativeHandle(ref, () => ({ read: () => {
            'background only';
            return runOnMainThread(() => {
                'main thread';
                const s = driver.current;
                return { draft: { ...s.draft }, viewport: { width: s.width, height: s.height } };
            })();
        } }), []);
    useEffect(() => {
        runOnMainThread(() => {
            'main thread';
            const s = driver.current;
            s.source = source;
            s.draft = value;
            s.disabled = disabled;
            s.maxScale = maxScale;
            s.gesture = undefined;
            paint();
        })();
    }, [source, value, disabled, maxScale]);
    return <view className="ui-image-editor-viewport" flatten={false} style={browser ? { touchAction: 'none' } : undefined} consume-slide-event={[[-180, 180]]} main-thread:bindlayoutchange={async (event) => {
            'main thread';
            const rect = await event.currentTarget.invoke('boundingClientRect');
            if (!rect || rect.width <= 0 || rect.height <= 0)
                return;
            const s = driver.current;
            s.left = rect.left;
            s.top = rect.top;
            s.width = rect.width;
            s.height = rect.height;
            s.gesture = undefined;
            paint();
        }} main-thread:bindtouchstart={(event) => {
        'main thread';
        start(event);
    }} main-thread:catchtouchmove={(event) => {
        'main thread';
        move(event);
    }} main-thread:bindtouchend={(event) => {
        'main thread';
        end(event);
    }} main-thread:bindtouchcancel={(event) => {
        'main thread';
        end(event, true);
    }} main-thread:bindmousedown={(event) => {
        'main thread';
        start(event);
    }} main-thread:global-bindmousemove={(event) => {
        'main thread';
        move(event);
    }} main-thread:global-bindmouseup={(event) => {
        'main thread';
        end(event);
    }}>
    <image className="ui-image-editor-image" src={source.uri} mode="scaleToFill" autoplay={false} style={{ width: '1px', height: '1px' }} main-thread:ref={(node) => {
        'main thread';
        driver.current.image = node;
        paint();
    }}/>
    {[0, 1, 2, 3].map(i => <view key={i} className="ui-image-editor-mask" user-interaction-enabled={false} native-interaction-enabled={false} main-thread:ref={(node) => {
        'main thread';
        driver.current.masks[i] = node;
        paint();
    }}/>)}
    <view className="ui-image-editor-frame" user-interaction-enabled={false} native-interaction-enabled={false} main-thread:ref={(node) => {
        'main thread';
        driver.current.frame = node;
        paint();
    }}>
      {[1, 2].map(i => <view key={`x${i}`} className="ui-image-editor-grid-x" style={{ left: `${i * 100 / 3}%` }}/>)}
      {[1, 2].map(i => <view key={`y${i}`} className="ui-image-editor-grid-y" style={{ top: `${i * 100 / 3}%` }}/>)}
    </view>
    {resizable ? [0, 1, 2, 3].map(i => <view key={i} className="ui-image-editor-corner" flatten={false} main-thread:ref={(node) => {
            'main thread';
            driver.current.corners[i] = node;
            paint();
        }} main-thread:catchtouchstart={(event) => {
            'main thread';
            start(event, i);
        }} main-thread:catchmousedown={(event) => {
            'main thread';
            start(event, i);
        }}><view className={`ui-image-editor-corner-mark ui-image-editor-corner-${i}`}/></view>) : null}
  </view>;
});
