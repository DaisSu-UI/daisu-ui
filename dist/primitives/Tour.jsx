import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { bubblePosition } from '../bubblePosition.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const validRect = (r) => r && [r.left, r.top, r.width, r.height].every(Number.isFinite) && r.width > 0 && r.height > 0;
export const positive = (n) => (Number.isFinite(n) ? Math.max(0, n) : 0);
function useTourController({ show = false, onShowChange, steps, current, defaultCurrent = 0, onCurrentChange, onChange, mask = true, maskColor = 'rgba(0,0,0,.55)', offset = 20, duration = 300, borderRadius = 4, padding = 8, prevText, nextText, skipText, finishText, highlightStyle, clickMaskNext = false, zIndex = 999, showTourButtons = true, rootPortal = false, missingStrategy = 'stop', scrollToTarget, getTargetRect, onPrev, onNext, onFinish, onSkip, onError, renderContent, renderHighlight, renderPrev, renderNext, renderSkip, renderFinish, className = '', style, }, ref) {
    const { t: localeText } = useLocale();
    prevText ??= localeText('tour.prev');
    nextText ??= localeText('tour.next');
    skipText ??= localeText('tour.skip');
    finishText ??= localeText('common.done');
    const [inner, setInner] = useState(defaultCurrent), [revision, setRevision] = useState(0);
    const [geometry, setGeometry] = useState(null);
    const [panelSize, setPanelSize] = useState({ width: 224, height: 100 });
    const [actionsWidth, setActionsWidth] = useState(0);
    const viewport = useRef(null), generation = useRef(0), ended = useRef(false);
    const callbacks = useRef({
        scrollToTarget,
        getTargetRect,
        onError,
        onCurrentChange,
        onChange,
        onShowChange,
    });
    useEffect(() => {
        callbacks.current = {
            scrollToTarget,
            getTargetRect,
            onError,
            onCurrentChange,
            onChange,
            onShowChange,
        };
    });
    const selected = Math.max(0, Math.min(Math.max(0, steps.length - 1), Number.isFinite(current ?? inner) ? Math.trunc(current ?? inner) : 0));
    const step = steps[selected];
    const identity = JSON.stringify(steps.map((s) => [s.element, s.padding, s.offset, s.placement]));
    const setIndex = (index) => {
        'background only';
        if (current === undefined)
            setInner(index);
        onCurrentChange?.(index);
        onChange?.({ current: index });
    };
    const close = (reason) => {
        'background only';
        if (!show || ended.current)
            return;
        ended.current = true;
        generation.current++;
        setGeometry(null);
        onShowChange?.(false);
        (reason === 'finish' ? onFinish : onSkip)?.({ current: selected, total: steps.length });
    };
    const navigate = (direction) => {
        'background only';
        if (!show || ended.current || !step)
            return;
        const next = selected + direction;
        if (next >= steps.length) {
            close('finish');
            return;
        }
        if (next < 0)
            return;
        const event = {
            prevCurrent: selected,
            current: next,
            total: steps.length,
            isElementInTop: !!geometry && geometry.target.top < geometry.viewport.top + geometry.viewport.height / 2,
        };
        setIndex(next);
        (direction < 0 ? onPrev : onNext)?.(event);
    };
    const updatePosition = () => {
        'background only';
        setRevision((n) => n + 1);
    };
    useImperativeHandle(ref, () => ({
        handlePrev: () => navigate(-1),
        handleNext: () => navigate(1),
        handleSkip: () => close('skip'),
        handleFinish: () => close('finish'),
        updatePosition,
    }), [
        show,
        selected,
        steps,
        geometry,
        onShowChange,
        onCurrentChange,
        onChange,
        onPrev,
        onNext,
        onSkip,
        onFinish,
    ]);
    useEffect(() => {
        if (show)
            ended.current = false;
    }, [show]);
    useEffect(() => {
        const token = ++generation.current;
        let cancelled = false;
        if (!show || !step || ended.current) {
            setGeometry(null);
            return;
        }
        const read = (node) => new Promise((resolve) => {
            'background only';
            if (!node) {
                resolve(null);
                return;
            }
            node
                .invoke({
                method: 'boundingClientRect',
                params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
                success: (value) => resolve(value),
                fail: () => resolve(null),
            })
                .exec();
        });
        const measure = async () => {
            'background only';
            try {
                await callbacks.current.scrollToTarget?.(step, selected);
                if (cancelled || token !== generation.current)
                    return;
                const [target, bounds] = await Promise.all([
                    callbacks.current.getTargetRect
                        ? callbacks.current.getTargetRect(step, selected)
                        : read(lynx.createSelectorQuery().select(step.element)),
                    read(viewport.current),
                ]);
                if (cancelled || token !== generation.current)
                    return;
                if (!validRect(target) || !validRect(bounds)) {
                    setGeometry(null);
                    callbacks.current.onError?.({
                        message: localeText('tour.missing', { element: step.element }),
                        element: step.element,
                    });
                    if (missingStrategy === 'skip' && selected < steps.length - 1) {
                        if (current === undefined)
                            setInner(selected + 1);
                        callbacks.current.onCurrentChange?.(selected + 1);
                        callbacks.current.onChange?.({ current: selected + 1 });
                    }
                    else if (missingStrategy === 'hide' || missingStrategy === 'skip') {
                        ended.current = true;
                        callbacks.current.onShowChange?.(false);
                    }
                    return;
                }
                setGeometry({ index: selected, target: target, viewport: bounds });
            }
            catch (error) {
                if (!cancelled && token === generation.current) {
                    setGeometry(null);
                    callbacks.current.onError?.({ message: String(error), element: step.element });
                }
            }
        };
        const frame = setTimeout(() => {
            void measure();
        }, 32);
        return () => {
            cancelled = true;
            generation.current++;
            clearTimeout(frame);
        };
    }, [show, selected, identity, revision, missingStrategy, localeText]);
    const ready = show && !!step && !!geometry;
    const target = geometry?.target ?? { left: 0, top: 0, width: 0, height: 0 };
    const bounds = geometry?.viewport ?? { left: 0, top: 0, width: 0, height: 0 };
    const pad = positive(step?.padding ?? padding);
    const hole = {
        left: target.left - pad,
        top: target.top - pad,
        width: target.width + pad * 2,
        height: target.height + pad * 2,
    };
    const placement = step?.placement === 'auto' || !step?.placement
        ? hole.top + hole.height / 2 < bounds.top + bounds.height / 2
            ? 'bottom'
            : 'top'
        : step.placement;
    const position = bubblePosition(target, { left: 0, top: 0, ...panelSize }, {
        left: bounds.left + 12,
        top: bounds.top + 12,
        width: Math.max(0, bounds.width - 24),
        height: Math.max(0, bounds.height - 24),
    }, placement, positive(step?.offset ?? offset) - 6, false);
    const state = {
        current: selected,
        total: steps.length,
        step: step,
        elementInfo: hole,
        prev: () => navigate(-1),
        next: () => navigate(1),
        skip: () => close('skip'),
        finish: () => close('finish'),
    };
    return {
        viewport,
        show,
        updatePosition,
        ready,
        duration,
        className,
        zIndex,
        style,
        clickMaskNext,
        navigate,
        hole,
        borderRadius,
        mask,
        bounds,
        maskColor,
        highlightStyle,
        renderHighlight,
        state,
        position,
        actionsWidth,
        setPanelSize,
        renderContent,
        step,
        showTourButtons,
        setActionsWidth,
        selected,
        renderPrev,
        prevText,
        renderSkip,
        skipText,
        steps,
        renderFinish,
        finishText,
        renderNext,
        nextText,
        rootPortal,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const TourRoot = forwardRef(function TourRoot({ render, ...props }, ref) {
    const state = useTourController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const TourViewport = createViewPart('TourViewport');
export const TourBlocker = createViewPart('TourBlocker');
export const TourHighlight = createViewPart('TourHighlight');
export const TourPopover = createViewPart('TourPopover');
export const TourInfo = createTextPart('TourInfo');
export const TourButtons = createViewPart('TourButtons');
