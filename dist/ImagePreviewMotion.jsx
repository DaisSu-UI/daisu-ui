import { runOnBackground, runOnMainThread, useCallback, useEffect, useMainThreadRef, useRef, useState } from '@lynx-js/react';
import { useConfigProvider } from './configContext.js';
import { animateStyles } from './motion/animateStyles.js';
import { animate } from '@lynx-js/motion';
import { ensureMotionRuntime } from './motion/runtime.js';
import { measureSharedNode } from './motion/sharedMeasure.js';
import { resolveSharedEasing } from './motion/sharedEasing.js';
import { previewImageFrame, previewSourceFrame, previewReturnFrame, previewTransformedFrame, previewComposedTransform } from './imagePreviewGeometry.js' with { runtime: 'shared' };
// Keep native image decoding/layout out of the per-frame path. The clip scales
// to the desired rectangle; its image compensates for that scale, retaining
// aspectFill cropping without stretching the bitmap or resizing its request.
function flyImage(node, image, from, to, size, fromRadius, toRadius, duration, ease, onFrame) {
    'main thread';
    const width = Math.max(from.width, to.width), height = Math.max(from.height, to.height);
    const bitmap = previewImageFrame({ left: 0, top: 0, width, height }, size);
    node.setStyleProperties({ width: `${width}px`, height: `${height}px`, 'transform-origin': '0 0', opacity: '1' });
    image.setStyleProperties({ width: `${bitmap.width}px`, height: `${bitmap.height}px`,
        left: `${(width - bitmap.width) / 2}px`, top: `${(height - bitmap.height) / 2}px` });
    const draw = (progress) => {
        const rect = { left: from.left + (to.left - from.left) * progress, top: from.top + (to.top - from.top) * progress,
            width: from.width + (to.width - from.width) * progress, height: from.height + (to.height - from.height) * progress };
        const sx = rect.width / width, sy = rect.height / height;
        const cover = Math.max(rect.width / bitmap.width, rect.height / bitmap.height);
        node.setStyleProperties({ transform: `translate(${rect.left}px, ${rect.top}px) scale(${sx}, ${sy})`,
            'border-radius': `${(fromRadius + (toRadius - fromRadius) * progress) / Math.min(sx, sy)}px` });
        image.setStyleProperty('transform', `scale(${cover / sx}, ${cover / sy})`);
        onFrame(rect);
    };
    draw(0);
    if (!duration) {
        draw(1);
        return null;
    }
    ensureMotionRuntime();
    return animate(0, 1, { duration, ease: typeof ease === 'string' ? ease : [...ease], onUpdate: draw });
}
/** Image-specific composition over the same main-thread Motion engine as SharedTransition. */
export function ImagePreviewMotion({ show, index, src, imageCount = 1, options, onAfterLeave, children, gestureBridge, backdropColor }) {
    const { motion } = useConfigProvider();
    const viewport = useRef(null);
    const [phase, setPhase] = useState('preparing');
    const [frame, setFrame] = useState(null);
    const latest = useRef({ show, index, src, options, onAfterLeave, phase });
    latest.current = { show, index, src, options, onAfterLeave, phase };
    const generation = useRef(0), timer = useRef();
    const started = useRef(0);
    const completed = useRef(0);
    const imageSizes = useRef({});
    const returnTarget = useRef(null);
    const sourceFrames = useRef({});
    const fastPending = useRef(false), fastFinished = useRef(false);
    const fastStarted = useMainThreadRef(false);
    const flightGeneration = useMainThreadRef(0);
    const fastAfter = useMainThreadRef(null);
    const fastWatchdog = useMainThreadRef(undefined);
    const hero = useMainThreadRef(null);
    const heroImage = useMainThreadRef(null);
    const heroRect = useMainThreadRef(null);
    const backdrop = useMainThreadRef(null);
    const gallery = useMainThreadRef(null);
    const stops = useMainThreadRef([]);
    const heroSnapshot = useMainThreadRef({});
    const backdropSnapshot = useMainThreadRef({ opacity: 0 });
    const gallerySnapshot = useMainThreadRef({ opacity: 0 });
    const complete = useCallback((id, opening) => {
        'background only';
        if (generation.current !== id || latest.current.show !== opening || completed.current === id)
            return;
        completed.current = id;
        clearTimeout(timer.current);
        if (opening)
            setPhase('open');
        else
            latest.current.onAfterLeave();
    }, []);
    const markFast = useCallback(() => {
        'background only';
        fastPending.current = true;
    }, []);
    const finishFast = useCallback(() => {
        'background only';
        fastFinished.current = true;
        if (!latest.current.show)
            complete(generation.current, false);
    }, [complete]);
    function drive(token, entering, geometry, time, ease, imageKey) {
        'main thread';
        const flight = ++flightGeneration.current;
        if (gestureBridge)
            gestureBridge.current.motionActive = true;
        stops.current.forEach(stop => stop());
        stops.current = [];
        if (gestureBridge)
            gestureBridge.current.imageReady = undefined;
        if (!entering) {
            gestureBridge?.current.stop?.();
        }
        const notifyFastFinish = runOnBackground(finishFast);
        const notifyCompletion = runOnBackground(complete);
        const finish = (value, opening) => {
            if (flight !== flightGeneration.current)
                return;
            // Release native hit testing in the animation frame, before background
            // callbacks/rendering can delay removal of an already transparent layer.
            if (!opening) {
                gestureBridge?.current.layer?.setStyleProperty('display', 'none');
                gestureBridge?.current.layer?.setAttribute('user-interaction-enabled', false);
            }
            if (value === 0) {
                const after = fastAfter.current;
                if (!after)
                    return;
                fastAfter.current = null;
                if (typeof fastWatchdog.current === 'number')
                    clearTimeout(fastWatchdog.current);
                hero.current?.setStyleProperty('opacity', '0');
                notifyFastFinish();
                after();
            }
            else {
                if (opening && geometry) {
                    const handoff = (readyIndex) => {
                        if (readyIndex !== geometry.index)
                            return;
                        gallery.current?.setStyleProperty('opacity', '1');
                        gallerySnapshot.current.opacity = 1;
                        // A native load event can precede the drawable's first painted
                        // frame. Keep the matching shuttle over it for one paint before
                        // releasing it, rather than exposing an occasional empty frame.
                        requestAnimationFrame(() => {
                            requestAnimationFrame(() => {
                                if (flight !== flightGeneration.current)
                                    return;
                                hero.current?.setStyleProperty('opacity', '0');
                                heroSnapshot.current.opacity = 0;
                            });
                        });
                        if (gestureBridge) {
                            gestureBridge.current.imageReady = undefined;
                            gestureBridge.current.motionActive = false;
                        }
                    };
                    if (!gestureBridge || gestureBridge.current.sizes[geometry.index]?.imageKey === imageKey)
                        handoff(geometry.index);
                    else
                        gestureBridge.current.imageReady = handoff;
                }
                if (opening && !geometry && gestureBridge)
                    gestureBridge.current.motionActive = false;
                notifyCompletion(value, opening);
            }
        };
        const controls = [];
        const update = (node, from, to, snapshot, reset) => {
            if (!node)
                return;
            if (reset) {
                Object.keys(snapshot).forEach(key => { delete snapshot[key]; });
                Object.assign(snapshot, from);
                node.setStyleProperties(Object.fromEntries(Object.entries(from).map(([key, value]) => [key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value)])));
            }
            if (!time) {
                node.setStyleProperties(Object.fromEntries(Object.entries(to).map(([key, value]) => [key.replace(/[A-Z]/g, letter => `-${letter.toLowerCase()}`), String(value)])));
                Object.assign(snapshot, to);
                return;
            }
            controls.push(animateStyles(node, to, { duration: time, ease }, snapshot));
        };
        if (geometry) {
            // Read the actual displayed transform at handoff, on the same thread as
            // the gesture. No async return-value round trip or image-load gate.
            const bridge = gestureBridge?.current;
            const image = bridge?.images.find(item => item.index === geometry.index);
            const loadedSize = geometry.index === undefined ? undefined : bridge?.sizes[geometry.index];
            const size = (loadedSize?.imageKey === imageKey ? loadedSize : undefined) ?? geometry.imageSize;
            const displayed = geometry.viewport && size
                ? previewTransformedFrame(geometry.viewport, size, previewComposedTransform(image?.snapshot, bridge?.gallerySnapshot)) : undefined;
            const from = !entering && displayed ? displayed : geometry.from;
            const to = entering && displayed ? displayed : geometry.to;
            if (hero.current && heroImage.current) {
                const control = flyImage(hero.current, heroImage.current, geometry.preserve && heroRect.current ? heroRect.current : from, to, size ?? { width: entering ? to.width : from.width, height: entering ? to.height : from.height }, entering ? geometry.radius : 0, entering ? 0 : geometry.radius, time, ease, rect => { heroRect.current = rect; });
                if (control)
                    controls.push(control);
            }
            gallery.current?.setStyleProperty('opacity', '0');
            gallerySnapshot.current = { opacity: 0 };
        }
        else {
            hero.current?.setStyleProperty('opacity', '0');
            update(gallery.current, { opacity: entering ? 0 : 1 }, { opacity: entering ? 1 : 0 }, gallerySnapshot.current, true);
        }
        if (!entering && gestureBridge) {
            const displayed = Number(gestureBridge.current.opacitySnapshot?.opacity);
            backdropSnapshot.current.opacity = Number.isFinite(displayed) ? displayed : gestureBridge.current.opacity;
        }
        update(backdrop.current, { opacity: entering ? 0 : 1 }, { opacity: entering ? 1 : 0 }, backdropSnapshot.current, false);
        if (!controls.length) {
            finish(token, entering);
            return;
        }
        stops.current = controls.map(control => () => control.stop());
        let remaining = controls.length;
        controls.forEach(control => control.then(() => { remaining--; if (!remaining)
            finish(token, entering); }));
    }
    const play = useCallback((id, opening, boxes) => {
        'background only';
        if (generation.current !== id || started.current === id)
            return;
        started.current = id;
        clearTimeout(timer.current);
        const config = latest.current.options;
        const duration = config.duration ?? { enter: 360, leave: 280 };
        const configured = typeof duration === 'number' ? duration : duration[opening ? 'enter' : 'leave'];
        const seconds = motion.enabled && Number.isFinite(configured) ? Math.min(Math.max(0, configured), motion.reducedMotion ? 140 : Infinity) / 1000 : 0;
        // Native gesture cancellation can interrupt a compositor completion callback.
        // Lifecycle release is bounded even when the visual driver never resolves.
        timer.current = setTimeout(() => complete(id, opening), seconds * 1000 + 350);
        setPhase(boxes ? 'moving' : opening ? 'preparing' : 'closing');
        runOnMainThread(drive)(id, opening, boxes, seconds, resolveSharedEasing(config.easing, opening ? 'enter' : 'leave'), latest.current.src);
    }, [motion.enabled, motion.reducedMotion, complete]);
    useEffect(() => {
        const id = ++generation.current, current = latest.current;
        const preserve = current.phase === 'moving';
        if (!show && fastPending.current) {
            started.current = id;
            setPhase('moving');
            const duration = current.options.duration ?? { enter: 360, leave: 280 };
            const leave = typeof duration === 'number' ? duration : duration.leave;
            timer.current = setTimeout(() => complete(id, false), (Number.isFinite(leave) ? Math.max(0, leave) : 0) + 350);
            if (fastFinished.current)
                complete(id, false);
            return () => { generation.current++; clearTimeout(timer.current); };
        }
        fastPending.current = false;
        fastFinished.current = false;
        runOnMainThread(() => {
            'main thread';
            flightGeneration.current++;
            fastStarted.current = false;
            fastAfter.current = null;
            if (gestureBridge)
                gestureBridge.current.motionActive = true;
            if (gestureBridge)
                gestureBridge.current.imageReady = undefined;
            if (typeof fastWatchdog.current === 'number')
                clearTimeout(fastWatchdog.current);
            if (show && backdrop.current) {
                gestureBridge?.current.layer?.setStyleProperty('display', 'flex');
                gestureBridge?.current.layer?.setAttribute('user-interaction-enabled', true);
                // Respond while source measurement/decoding runs; the flight continues
                // from this opacity instead of restarting the backdrop.
                stops.current.forEach(stop => stop());
                backdropSnapshot.current = { opacity: 0 };
                const control = animateStyles(backdrop.current, { opacity: 1 }, { duration: motion.enabled && !motion.reducedMotion ? 0.14 : 0, ease: 'easeOut' }, backdropSnapshot.current);
                stops.current = [() => control.stop()];
            }
        })();
        setPhase(show ? 'preparing' : 'closing');
        const fallback = () => {
            'background only';
            play(id, show);
        };
        timer.current = setTimeout(fallback, show ? 1200 : 120);
        if (!motion.enabled || motion.reducedMotion || !current.src) {
            fallback();
            return;
        }
        if (!show) {
            const target = returnTarget.current;
            if (!target || target.index !== current.index || target.src !== current.src) {
                fallback();
                return;
            }
            const returnRect = previewReturnFrame(target.viewport, imageSizes.current[current.src]);
            if (!returnRect && !gestureBridge) {
                fallback();
                return;
            }
            setFrame({ ...target, id, opening: false, preserve, returnRect });
            return;
        }
        let source;
        try {
            source = current.options.getSource(current.index);
        }
        catch {
            fallback();
            return;
        }
        sourceFrames.current = {};
        const boundsRequest = measureSharedNode(viewport.current);
        void Promise.all([measureSharedNode(source ?? null), boundsRequest]).then(([sourceRect, bounds]) => {
            'background only';
            if (generation.current !== id || started.current === id)
                return;
            const compact = bounds && previewSourceFrame(sourceRect, bounds);
            if (!bounds || !compact) {
                fallback();
                return;
            }
            const target = { src: current.src, index: current.index, viewport: bounds, source: compact };
            sourceFrames.current[current.index] = target;
            returnTarget.current = target;
            setFrame({ ...target, id, opening: true, preserve });
        });
        return () => { generation.current++; clearTimeout(timer.current); };
    }, [show, motion.enabled, motion.reducedMotion]);
    // Other return targets are prepared after entrance, outside the click path.
    useEffect(() => {
        if (!show || phase !== 'open' || !returnTarget.current)
            return;
        const id = generation.current, bounds = returnTarget.current.viewport;
        for (let candidateIndex = 0; candidateIndex < imageCount; candidateIndex++) {
            if (sourceFrames.current[candidateIndex])
                continue;
            let candidate;
            try {
                candidate = latest.current.options.getSource(candidateIndex);
            }
            catch {
                continue;
            }
            if (!candidate)
                continue;
            void measureSharedNode(candidate).then(rect => {
                'background only';
                if (generation.current !== id)
                    return;
                const compact = previewSourceFrame(rect, bounds);
                if (compact)
                    sourceFrames.current[candidateIndex] = { viewport: bounds, source: compact };
            });
        }
    }, [show, phase, imageCount]);
    // Prepare the selected thumbnail and decode the shuttle while the gallery is
    // open. Releasing a drag must never start a new native measurement/load cycle.
    useEffect(() => {
        if (!show || phase !== 'open')
            return;
        if (returnTarget.current?.index === index && returnTarget.current.src === src)
            return;
        returnTarget.current = null;
        const prepared = sourceFrames.current[index];
        if (prepared) {
            const target = { ...prepared, src, index };
            returnTarget.current = target;
            setFrame({ ...target, id: generation.current, opening: true, preserve: false });
            return;
        }
        let source, cancelled = false;
        try {
            source = options.getSource(index);
        }
        catch {
            return;
        }
        void Promise.all([measureSharedNode(source ?? null), measureSharedNode(viewport.current)]).then(([sourceRect, bounds]) => {
            'background only';
            if (cancelled || !latest.current.show)
                return;
            const compact = bounds && previewSourceFrame(sourceRect, bounds);
            if (!bounds || !compact)
                return;
            const target = { src, index, viewport: bounds, source: compact };
            returnTarget.current = target;
            setFrame({ ...target, id: generation.current, opening: true, preserve: false });
        });
        return () => { cancelled = true; };
    }, [show, phase, index, src]);
    // A close reuses the decoded gallery/hero dimensions. A cached native image
    // need not emit another load event, so loading must never gate the return.
    useEffect(() => {
        if (!frame)
            return;
        // Keep preparation out of JSX/ref callbacks: native ref wrappers can be
        // recreated on a background commit, resetting an already running flight.
        if (frame.opening && !frame.preserve && started.current !== frame.id) {
            runOnMainThread((rect) => {
                'main thread';
                hero.current?.setStyleProperties({ opacity: '0', width: `${rect.width}px`, height: `${rect.height}px`, transform: `translate(${rect.left}px, ${rect.top}px)` });
            })(frame.source);
        }
        const rawRadius = latest.current.options.sourceRadius ?? 8;
        const radius = Number.isFinite(rawRadius) ? Math.max(0, rawRadius) : 8;
        if (frame.opening) {
            const size = imageSizes.current[frame.src], fitted = size && previewImageFrame(frame.viewport, size);
            if (fitted)
                play(frame.id, true, { from: frame.source, to: fitted, radius, preserve: frame.preserve, viewport: frame.viewport, index: frame.index, imageSize: size });
            return;
        }
        play(frame.id, false, { from: frame.returnRect ?? frame.source, to: frame.source, viewport: frame.viewport, index: frame.index,
            radius, preserve: frame.preserve });
    }, [frame, play]);
    // Like extended_image's Hero, the release and shuttle handoff share one
    // main-thread frame. Background rendering only synchronizes visibility.
    useEffect(() => {
        if (!gestureBridge || !show || phase !== 'open' || !frame || frame.index !== index || frame.src !== src || !motion.enabled || motion.reducedMotion)
            return;
        const duration = options.duration ?? { enter: 360, leave: 280 };
        const configured = typeof duration === 'number' ? duration : duration.leave;
        const seconds = Number.isFinite(configured) ? Math.max(0, configured) / 1000 : 0;
        const radius = Number.isFinite(options.sourceRadius ?? 8) ? Math.max(0, options.sourceRadius ?? 8) : 8;
        const geometry = { from: frame.source, to: frame.source, viewport: frame.viewport, index, radius, preserve: false };
        const easing = resolveSharedEasing(options.easing, 'leave');
        runOnMainThread(() => {
            'main thread';
            const notifyFastFinish = runOnBackground(finishFast);
            gestureBridge.current.dismiss = onFinished => {
                if (fastStarted.current || !hero.current || gestureBridge.current.sizes[index]?.imageKey !== src)
                    return false;
                fastStarted.current = true;
                fastAfter.current = onFinished;
                gestureBridge.current.closing = true;
                gallery.current?.setAttribute('user-interaction-enabled', false);
                runOnBackground(markFast)();
                drive(0, false, geometry, seconds, easing, src);
                if (fastAfter.current)
                    fastWatchdog.current = setTimeout(() => {
                        const after = fastAfter.current;
                        if (!after)
                            return;
                        fastAfter.current = null;
                        hero.current?.setStyleProperty('opacity', '0');
                        gestureBridge.current.layer?.setStyleProperty('display', 'none');
                        gestureBridge.current.layer?.setAttribute('user-interaction-enabled', false);
                        notifyFastFinish();
                        after();
                    }, seconds * 1000 + 150);
                return true;
            };
        })();
        return () => { runOnMainThread(() => {
            'main thread';
            gestureBridge.current.dismiss = undefined;
        })(); };
    }, [show, phase, frame, index, src, motion.enabled, motion.reducedMotion, options.duration, options.sourceRadius, options.easing]);
    useEffect(() => () => {
        generation.current++;
        clearTimeout(timer.current);
        runOnMainThread(() => {
            'main thread';
            flightGeneration.current++;
            stops.current.forEach(stop => stop());
            stops.current = [];
            if (typeof fastWatchdog.current === 'number')
                clearTimeout(fastWatchdog.current);
            fastAfter.current = null;
            if (gestureBridge)
                gestureBridge.current.imageReady = undefined;
        })();
    }, []);
    return <>
    <view className="ui-image-preview-motion-viewport" ref={viewport} flatten={false} user-interaction-enabled={false} native-interaction-enabled={false}/>
    <view className="ui-image-preview-motion-backdrop" main-thread:ref={node => {
            'main thread';
            backdrop.current = node;
            if (gestureBridge)
                gestureBridge.current.backdrop = node;
        }} user-interaction-enabled={false} native-interaction-enabled={false} style={backdropColor === undefined ? undefined : { backgroundColor: backdropColor }}/>
    <view className="ui-image-preview-motion-gallery" main-thread:ref={node => {
            'main thread';
            gallery.current = node;
            if (gestureBridge)
                gestureBridge.current.gallery = node;
        }} user-interaction-enabled={show && phase === 'open'}>{children}</view>
    {frame ? <view className="ui-image-preview-motion-image" main-thread:ref={hero} flatten={false} user-interaction-enabled={false} native-interaction-enabled={false}>
      <image key={frame.src} src={frame.src} mode="aspectFill" main-thread:ref={heroImage} defer-src-invalidation style={{ width: '100%', height: '100%', position: 'absolute' }} bindload={event => {
                'background only';
                if (!frame.opening)
                    return;
                imageSizes.current[frame.src] = { width: event.detail.width, height: event.detail.height };
                const fitted = previewImageFrame(frame.viewport, event.detail);
                if (!fitted) {
                    play(frame.id, true);
                    return;
                }
                const rawRadius = latest.current.options.sourceRadius ?? 8;
                play(frame.id, true, { from: frame.source, to: fitted,
                    radius: Number.isFinite(rawRadius) ? Math.max(0, rawRadius) : 4, preserve: frame.preserve,
                    viewport: frame.viewport, index: frame.index, imageSize: event.detail });
            }} binderror={() => {
            'background only';
            play(frame.id, frame.opening);
        }}/>
    </view> : null}
  </>;
}
