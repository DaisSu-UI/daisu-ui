import { runOnBackground, runOnMainThread, useEffect, useMainThreadRef, useRef } from '@lynx-js/react';
import { useConfigProvider } from './configContext.js';
import { animateStyles } from './motion/animateStyles.js';
import { newPreviewGesture, startPreviewGesture, movePreviewGesture, finishPreviewGesture, togglePreviewZoom, previewGestureRect, previewEventPoints, previewDismissOpacity, initializePreviewGesture } from './imagePreviewGestureModel.js' with { runtime: 'shared' };
import { resolvePreviewConfig } from './imagePreviewConfig.js';
import { SwiperTouchScope } from './swiperTouchScope.js';
import { previewComposedTransform } from './imagePreviewGeometry.js' with { runtime: 'shared' };
export function usePreviewGestureBridge() {
    return useMainThreadRef({ images: [], sizes: {}, rect: null, backdrop: null, opacity: 1 });
}
/** Register all loop duplicates; their transforms must agree before paging reuses them. */
export function ImagePreviewGestureImage({ index, bridge, children }) {
    const previous = useMainThreadRef(null);
    function attach(node) {
        'main thread';
        bridge.current.images = bridge.current.images.filter(item => item.node !== previous.current);
        if (node) {
            // A pager may mount its image after the initial driver effect/layout.
            // Apply the current target immediately, including cached/initial zoom.
            const snapshot = { ...(bridge.current.imageTransforms?.[index] ?? { x: 0, y: 0, scale: 1 }) };
            node.setStyleProperty('transform', `translate(${snapshot.x}px, ${snapshot.y}px) scale(${snapshot.scale})`);
            bridge.current.images.push({ index, node, snapshot });
        }
        previous.current = node;
    }
    return <view className="ui-image-preview-image" flatten={false} main-thread:ref={attach}>{children}</view>;
}
/** One owner arbitrates pinch/pan/dismiss against the existing main-thread pager. */
export function ImagePreviewGestures({ bridge, index, session, imageKey, previewVisible, enabled, zoomable, maxScale, doubleTapScale, plainDismiss, dismissDuration, gestureConfig, slideConfig, onSlidingPage, swipeToClose, onClick, onLongPress, onClose, onClaim, onPressStart, children }) {
    const { motion } = useConfigProvider();
    const config = resolvePreviewConfig(gestureConfig, slideConfig, maxScale), configKey = JSON.stringify(config);
    const seconds = motion.enabled ? Math.min(config.animationDuration, motion.reducedMotion ? 100 : Infinity) / 1000 : 0;
    const reboundSeconds = motion.enabled ? Math.min(config.resetPageDuration, motion.reducedMotion ? 140 : Infinity) / 1000 : 0;
    const leaveSeconds = motion.enabled && Number.isFinite(dismissDuration)
        ? Math.min(Math.max(0, dismissDuration), motion.reducedMotion ? 140 : Infinity) / 1000 : 0;
    const gesture = useMainThreadRef(newPreviewGesture(config));
    const cache = useMainThreadRef({});
    const previous = useMainThreadRef({ session, imageKey, index, configKey });
    const imageInitialized = useMainThreadRef(false);
    const interactive = useMainThreadRef(enabled);
    const stops = useMainThreadRef([]);
    const lastTouch = useMainThreadRef(0);
    const lastPhysicalTap = useMainThreadRef(0);
    const leaveTimer = useMainThreadRef(undefined);
    const leaveDone = useMainThreadRef(false);
    const leaveGeneration = useMainThreadRef(0);
    const lastSlideEvent = useMainThreadRef(0), observeSlide = typeof onSlidingPage === 'function';
    const browser = typeof SystemInfo !== 'undefined' && ['web', 'web-ssr'].includes(String(SystemInfo.platform).toLowerCase());
    const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
    // Browser gesture arbitration must be declared before the first touch. This
    // Web-only style is never sent to the native Lynx CSS parser.
    const webStyle = browser ? { touchAction: 'none' } : undefined;
    const latest = useRef({ enabled, index, onClick, onLongPress, onClose, onClaim, onPressStart, onSlidingPage });
    latest.current = { enabled, index, onClick, onLongPress, onClose, onClaim, onPressStart, onSlidingPage };
    const pressTimer = useRef(), tapTimer = useRef();
    const tap = useRef(), pressFired = useRef(false);
    const mounted = useRef(true), token = useRef(0);
    const cancelPending = () => {
        'background only';
        clearTimeout(pressTimer.current);
        clearTimeout(tapTimer.current);
        tap.current = undefined;
    };
    const notifySlide = (event) => {
        'background only';
        if (mounted.current)
            latest.current.onSlidingPage?.(event);
    };
    function slideEvent(phase, willClose = false) {
        'main thread';
        const s = gesture.current;
        return { index, phase, offset: { x: s.x, y: s.y }, slideOffset: { x: s.slideX, y: s.slideY },
            viewport: { width: s.width, height: s.height }, scale: s.scale, opacity: previewDismissOpacity(s), willClose };
    }
    function publishSlide(event) {
        'main thread';
        if (!observeSlide)
            return;
        const now = Date.now();
        if (event.phase === 'move' && now - lastSlideEvent.current < 32)
            return;
        lastSlideEvent.current = now;
        runOnBackground(notifySlide)(event);
    }
    function apply(animated, requestedTime) {
        'main thread';
        const time = requestedTime === undefined ? seconds : requestedTime;
        // extended_image drives both rebound tweens with one linear controller.
        // Keep the backdrop in step with the image, including an interrupted return.
        const ease = requestedTime === undefined ? 'easeOut' : 'linear';
        stops.current.forEach(stop => stop());
        stops.current = [];
        const s = gesture.current, b = bridge.current;
        const wholePage = config.slideType === 'wholePage' && (s.mode === 'dismiss' || s.rebounding);
        const opacity = previewDismissOpacity(s);
        b.rect = previewGestureRect(s);
        (b.imageTransforms ??= {})[index] = { x: wholePage ? 0 : s.x, y: wholePage ? 0 : s.y, scale: wholePage ? s.returnScale : s.scale };
        for (const item of b.images) {
            if (item.index !== index)
                continue;
            if (animated && time) {
                const control = animateStyles(item.node, { x: wholePage ? 0 : s.x, y: wholePage ? 0 : s.y, scale: wholePage ? s.returnScale : s.scale }, { duration: time, ease }, item.snapshot);
                stops.current.push(() => control.stop());
            }
            else {
                const x = wholePage ? 0 : s.x, y = wholePage ? 0 : s.y, scale = wholePage ? s.returnScale : s.scale;
                item.node.setStyleProperty('transform', `translate(${x}px, ${y}px) scale(${scale})`);
                Object.assign(item.snapshot, { x, y, scale });
            }
        }
        const page = b.gallerySnapshot ?? (b.gallerySnapshot = { x: 0, y: 0, scale: 1 });
        if (b.gallery && (wholePage || page.x !== 0 || page.y !== 0 || page.scale !== 1)) {
            const target = { x: wholePage ? s.x : 0, y: wholePage ? s.y : 0, scale: wholePage ? s.scale / s.returnScale : 1 };
            if (animated && time) {
                const control = animateStyles(b.gallery, target, { duration: time, ease }, page);
                stops.current.push(() => control.stop());
            }
            else {
                b.gallery.setStyleProperty('transform', `translate(${target.x}px, ${target.y}px) scale(${target.scale})`);
                Object.assign(page, target);
            }
        }
        // During shared entrance/return the motion driver owns the backdrop.
        // Geometry initialization (including a late image load) must not flash it to 1.
        const ownsBackdrop = !b.closing && (plainDismiss || (interactive.current && b.motionActive === false));
        if (b.backdrop && ownsBackdrop) {
            const snapshot = b.opacitySnapshot ?? (b.opacitySnapshot = { opacity: b.opacity });
            if (animated && time) {
                const control = animateStyles(b.backdrop, { opacity }, { duration: time, ease }, snapshot);
                stops.current.push(() => control.stop());
            }
            else {
                b.backdrop.setStyleProperty('opacity', String(opacity));
                snapshot.opacity = opacity;
            }
        }
        if (ownsBackdrop)
            b.opacity = opacity;
    }
    function resetImages() {
        'main thread';
        const b = bridge.current;
        b.imageTransforms = {};
        for (const item of b.images) {
            item.node.setStyleProperty('transform', 'translate(0px, 0px) scale(1)');
            Object.assign(item.snapshot, { x: 0, y: 0, scale: 1 });
        }
    }
    const longPress = () => {
        'background only';
        if (!latest.current.enabled || pressFired.current)
            return;
        const ticket = token.current;
        runOnMainThread(() => {
            'main thread';
            const s = gesture.current;
            if (s.moved || s.multiple || s.suppressed)
                return false;
            s.suppressed = true;
            return true;
        })().then(allowed => {
            'background only';
            if (!allowed || !mounted.current || ticket !== token.current || !latest.current.enabled || pressFired.current)
                return;
            pressFired.current = true;
            cancelPending();
            latest.current.onLongPress();
        });
    };
    const beginPress = () => {
        'background only';
        clearTimeout(pressTimer.current);
        pressFired.current = false;
        latest.current.onPressStart();
        if (browser)
            pressTimer.current = setTimeout(longPress, 600);
    };
    const claim = () => {
        'background only';
        cancelPending();
        latest.current.onClaim();
    };
    const endPress = () => {
        'background only';
        clearTimeout(pressTimer.current);
    };
    const close = () => {
        'background only';
        if (latest.current.enabled)
            latest.current.onClose();
    };
    function dismissPlain() {
        'main thread';
        if (!plainDismiss || bridge.current.closing)
            return false;
        const b = bridge.current, s = gesture.current;
        const ticket = ++leaveGeneration.current;
        b.closing = true;
        leaveDone.current = false;
        b.gallery?.setAttribute('user-interaction-enabled', false);
        const notifyClose = runOnBackground(close);
        const done = () => {
            if (leaveDone.current || leaveGeneration.current !== ticket)
                return;
            leaveDone.current = true;
            if (typeof leaveTimer.current === 'number')
                clearTimeout(leaveTimer.current);
            b.gallery?.setStyleProperty('opacity', '0');
            b.backdrop?.setStyleProperty('opacity', '0');
            notifyClose();
        };
        if (!leaveSeconds) {
            done();
            return true;
        }
        // No source rectangle exists. Continue the released slide while fading;
        // never reset to the fitted frame or run a second Overlay leave afterwards.
        const travel = Math.min((config.slideAxis === 'horizontal' ? s.width : s.height) * .18, Math.max(48, s.dismissDistance * .5));
        const distance = Math.max(1, s.dismissDistance);
        const x = s.x + (config.slideAxis === 'vertical' ? 0 : s.slideX / distance * travel);
        const y = s.y + (config.slideAxis === 'horizontal' ? 0 : s.slideY / distance * travel);
        const wholePage = config.slideType === 'wholePage' && !!b.gallery;
        const controls = [];
        if (!wholePage)
            for (const item of b.images)
                if (item.index === index)
                    controls.push(animateStyles(item.node, { x, y, scale: s.scale }, { duration: leaveSeconds, ease: 'easeOut' }, item.snapshot));
        if (b.gallery)
            controls.push(animateStyles(b.gallery, wholePage ? { opacity: 0, x, y, scale: s.scale / s.returnScale } : { opacity: 0 }, { duration: leaveSeconds, ease: 'easeOut' }, wholePage ? b.gallerySnapshot ?? { opacity: 1, x: s.x, y: s.y, scale: s.scale / s.returnScale } : { opacity: 1 }));
        if (b.backdrop)
            controls.push(animateStyles(b.backdrop, { opacity: 0 }, { duration: leaveSeconds, ease: 'easeOut' }, b.opacitySnapshot ?? { opacity: b.opacity }));
        stops.current = controls.map(control => () => control.stop());
        let remaining = controls.length;
        controls.forEach(control => control.then(() => { remaining--; if (!remaining)
            done(); }));
        leaveTimer.current = setTimeout(done, leaveSeconds * 1000 + 150);
        if (!remaining)
            done();
        return true;
    }
    const clicked = (x, y) => {
        'background only';
        if (!latest.current.enabled || pressFired.current)
            return;
        if (!zoomable) {
            latest.current.onClick();
            return;
        }
        const previous = tap.current, now = Date.now();
        clearTimeout(tapTimer.current);
        if (previous && now - previous.at < 280 && Math.hypot(x - previous.x, y - previous.y) < 32) {
            tap.current = undefined;
            runOnMainThread((point) => {
                'main thread';
                togglePreviewZoom(gesture.current, point, maxScale, doubleTapScale);
                apply(true);
            })({ clientX: x, clientY: y });
        }
        else {
            tap.current = { at: now, x, y };
            tapTimer.current = setTimeout(() => {
                'background only';
                tap.current = undefined;
                if (mounted.current && latest.current.enabled)
                    latest.current.onClick();
            }, 280);
        }
    };
    function start(points) {
        'main thread';
        if (bridge.current.closing)
            return true;
        if (!enabled)
            return false;
        stops.current.forEach(stop => stop());
        stops.current = [];
        const s = gesture.current, size = bridge.current.sizes[index];
        if (size?.imageKey === imageKey) {
            s.imageWidth = size.width;
            s.imageHeight = size.height;
        }
        // Rebase an interrupted snap animation at the currently displayed transform.
        const image = Object.values(bridge.current.images).find(item => item.index === index);
        if (image)
            Object.assign(s, previewComposedTransform(image.snapshot, bridge.current.gallerySnapshot));
        const owned = startPreviewGesture(s, points, zoomable);
        if (points.length === 1)
            runOnBackground(beginPress)();
        if (owned && points.length > 1)
            runOnBackground(claim)();
        return owned;
    }
    function move(points) {
        'main thread';
        if (bridge.current.closing)
            return true;
        if (!enabled)
            return false;
        const s = gesture.current, wasMoved = s.moved, wasSliding = s.mode === 'dismiss';
        const owned = movePreviewGesture(s, points, maxScale, swipeToClose);
        if (!wasMoved && s.moved) {
            if (owned && s.mode !== 'pending')
                runOnBackground(claim)();
            else
                runOnBackground(cancelPending)();
        }
        if (owned && s.mode !== 'pending')
            apply(false);
        if (owned && s.mode === 'dismiss' && observeSlide)
            publishSlide(slideEvent(wasSliding ? 'move' : 'start'));
        return owned;
    }
    function finish(points, cancelled) {
        'main thread';
        if (bridge.current.closing)
            return true;
        const s = gesture.current;
        if (s.mode === 'idle')
            return false;
        const tapped = enabled && !cancelled && !points.length && !s.moved && !s.multiple && !s.suppressed
            && (s.mode === 'pending' || s.mode === 'pan');
        const tapX = s.startX, tapY = s.startY;
        const owned = s.mode !== 'page' && s.mode !== 'pending';
        const wasDismiss = s.mode === 'dismiss';
        const released = wasDismiss && observeSlide ? slideEvent('end') : undefined;
        const dismiss = finishPreviewGesture(s, points, cancelled || !enabled, swipeToClose);
        if (released) {
            released.willClose = dismiss;
            publishSlide(released);
        }
        runOnBackground(endPress)();
        if (dismiss) {
            apply(false);
            // Keep React commits out of the flight; the main-thread shuttle signals
            // visibility only after reaching the thumbnail.
            const notifyClose = runOnBackground(close);
            const driven = bridge.current.dismiss?.(notifyClose) || dismissPlain();
            if (!driven)
                notifyClose();
        }
        else if (!points.length || cancelled)
            apply(true, wasDismiss ? reboundSeconds : undefined);
        if (tapped) {
            lastPhysicalTap.current = Date.now();
            runOnBackground(clicked)(tapX, tapY);
        }
        return owned;
    }
    useEffect(() => {
        token.current++;
        cancelPending();
        runOnMainThread(() => {
            'main thread';
            stops.current.forEach(stop => stop());
            stops.current = [];
            leaveGeneration.current++;
            if (typeof leaveTimer.current === 'number')
                clearTimeout(leaveTimer.current);
            const old = gesture.current, meta = previous.current, b = bridge.current;
            if (meta.session !== session || meta.configKey !== configKey || !config.cacheGesture)
                cache.current = {};
            else if (old.width && old.height) {
                const image = b.images.find(item => item.index === meta.index);
                const displayed = previewComposedTransform(image?.snapshot, b.gallerySnapshot);
                cache.current[meta.index] = { imageKey: meta.imageKey, width: old.width, height: old.height,
                    x: old.rebounding ? 0 : displayed.x, y: old.rebounding ? 0 : displayed.y,
                    scale: old.rebounding ? old.returnScale : displayed.scale };
            }
            const next = { ...newPreviewGesture(config), width: old.width, height: old.height };
            const candidateSize = b.sizes[index];
            const size = candidateSize?.imageKey === imageKey ? candidateSize : undefined;
            if (size) {
                next.imageWidth = size.width;
                next.imageHeight = size.height;
            }
            initializePreviewGesture(next);
            const saved = config.cacheGesture ? cache.current[index] : undefined;
            if (saved && saved.imageKey === imageKey && saved.width === old.width && saved.height === old.height) {
                next.scale = Math.min(config.maxScale, Math.max(config.minScale, saved.scale));
                next.x = saved.x;
                next.y = saved.y;
            }
            gesture.current = next;
            imageInitialized.current = !!size;
            previous.current = { session, imageKey, index, configKey };
            b.rect = null;
            b.closing = false;
            leaveDone.current = false;
            if (plainDismiss) {
                b.gallery?.setStyleProperty('opacity', '1');
                b.gallery?.setAttribute('user-interaction-enabled', true);
            }
            if (b.gallerySnapshot)
                b.gallerySnapshot.opacity = 1;
            if (!config.cacheGesture || !Object.keys(cache.current).length)
                resetImages();
            apply(false);
        })();
    }, [index, session, imageKey, configKey, zoomable, doubleTapScale, swipeToClose]);
    useEffect(() => {
        if (previewVisible)
            return;
        runOnMainThread(() => {
            'main thread';
            cache.current = {};
        })();
    }, [previewVisible]);
    useEffect(() => {
        runOnMainThread(() => {
            'main thread';
            bridge.current.imageLoaded = loadedIndex => {
                if (loadedIndex !== index || imageInitialized.current)
                    return;
                const size = bridge.current.sizes[index], s = gesture.current;
                if (!size || size.imageKey !== imageKey)
                    return;
                s.imageWidth = size.width;
                s.imageHeight = size.height;
                imageInitialized.current = true;
                if (!s.moved && (s.mode === 'idle' || s.mode === 'pending')) {
                    initializePreviewGesture(s);
                    apply(false);
                }
            };
        })();
        return () => { runOnMainThread(() => {
            'main thread';
            bridge.current.imageLoaded = undefined;
        })(); };
    }, [index, imageKey, configKey]);
    useEffect(() => {
        if (enabled) {
            runOnMainThread(() => {
                'main thread';
                interactive.current = true;
                if (!bridge.current.closing)
                    return;
                leaveGeneration.current++;
                if (typeof leaveTimer.current === 'number')
                    clearTimeout(leaveTimer.current);
                bridge.current.closing = false;
                const s = gesture.current;
                s.dismissDistance = 0;
                s.slideX = 0;
                s.slideY = 0;
                s.rebounding = false;
                s.mode = 'idle';
                initializePreviewGesture(s);
                apply(false);
                if (plainDismiss) {
                    bridge.current.gallery?.setStyleProperty('opacity', '1');
                    bridge.current.gallery?.setAttribute('user-interaction-enabled', true);
                }
            })();
            return;
        }
        token.current++;
        cancelPending();
        runOnMainThread(() => {
            'main thread';
            interactive.current = false;
            stops.current.forEach(stop => stop());
            stops.current = [];
            leaveGeneration.current++;
            if (typeof leaveTimer.current === 'number')
                clearTimeout(leaveTimer.current);
            const s = gesture.current, image = bridge.current.images.find(item => item.index === index);
            if (image) {
                Object.assign(s, previewComposedTransform(image.snapshot, bridge.current.gallerySnapshot));
                bridge.current.rect = previewGestureRect(s);
            }
        })();
    }, [enabled]);
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            token.current++;
            cancelPending();
            runOnMainThread(() => {
                'main thread';
                stops.current.forEach(stop => stop());
                stops.current = [];
                bridge.current.rect = null;
                leaveGeneration.current++;
                if (typeof leaveTimer.current === 'number')
                    clearTimeout(leaveTimer.current);
            })();
        };
    }, []);
    useEffect(() => {
        runOnMainThread(() => {
            'main thread';
            bridge.current.stop = () => { stops.current.forEach(stop => stop()); stops.current = []; };
        })();
        return () => { runOnMainThread(() => {
            'main thread';
            bridge.current.stop = undefined;
        })(); };
    }, []);
    return <view className="ui-image-preview-gestures" flatten={false} style={webStyle} ios-enable-simultaneous-touch={ios || undefined} main-thread:bindlayoutchange={event => {
            'main thread';
            const s = gesture.current;
            if (s.width !== event.detail.width || s.height !== event.detail.height) {
                s.width = event.detail.width;
                s.height = event.detail.height;
                s.mode = 'idle';
                s.suppressed = true;
                s.rebounding = false;
                s.dismissDistance = 0;
                s.slideX = 0;
                s.slideY = 0;
                cache.current = {};
                resetImages();
                initializePreviewGesture(s);
                apply(false);
                runOnBackground(cancelPending)();
            }
        }} main-thread:capture-bindtouchstart={event => {
        'main thread';
        lastTouch.current = Date.now();
        if (start(previewEventPoints(event.touches, event.changedTouches, false, browser)))
            event.stopPropagation();
    }} main-thread:capture-bindtouchmove={event => {
        'main thread';
        if (move(previewEventPoints(event.touches, event.changedTouches, false, browser)))
            event.stopPropagation();
    }} main-thread:capture-bindtouchend={event => {
        'main thread';
        if (finish(previewEventPoints(event.touches, event.changedTouches, true, browser), false))
            event.stopPropagation();
    }} main-thread:capture-bindtouchcancel={event => {
        'main thread';
        if (finish([], true))
            event.stopPropagation();
    }} main-thread:capture-bindmousedown={event => {
            'main thread';
            if (event.button !== 0 || Date.now() - lastTouch.current < 700)
                return;
            if (start([{ clientX: event.clientX, clientY: event.clientY }]))
                event.stopPropagation();
        }} main-thread:capture-bindmousemove={event => {
            'main thread';
            if (!(event.buttons & 1) || Date.now() - lastTouch.current < 700)
                return;
            if (move([{ clientX: event.clientX, clientY: event.clientY }]))
                event.stopPropagation();
        }} main-thread:capture-bindmouseup={event => {
        'main thread';
        if (Date.now() - lastTouch.current >= 700 && finish([], false))
            event.stopPropagation();
    }} main-thread:capture-bindtap={event => {
            'main thread';
            event.stopPropagation();
            // Physical taps are recognized at release, including after an owned pinch;
            // keep an event-only fallback for accessibility without counting twice.
            if (enabled && !gesture.current.suppressed && Date.now() - lastPhysicalTap.current > 500)
                runOnBackground(clicked)(event.detail.x, event.detail.y);
        }}><SwiperTouchScope.Provider value={ios}>{children}</SwiperTouchScope.Provider></view>;
}
