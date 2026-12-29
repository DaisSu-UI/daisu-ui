import { createViewPart } from "./parts.jsx";
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export function useStickyId() {
    const [id, setId] = useState('');
    useEffect(() => {
        setId(`ui-sticky-${++stickySequence}`);
    }, []);
    return id;
}
export let stickySequence = 0;
function useStickyBoxController({ children, className = '', style }) {
    const id = useStickyId(), node = useRef(null), dimensions = useRef({ width: 0, height: 0 }), [revision, setRevision] = useState(0);
    return { id, node, revision, className, style, dimensions, setRevision, children };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function StickyBoxRoot({ render, ...props }) {
    const state = useStickyBoxController(props);
    return state == null ? null : (<BoxContext.Provider value={{ id: state.id, node: state.node, revision: state.revision }}>
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </BoxContext.Provider>);
}
import { createContext, useContext } from '@lynx-js/react';
export const BoxContext = createContext(undefined);
export function measure(node) {
    'background only';
    return new Promise((resolve) => {
        if (!node) {
            resolve(undefined);
            return;
        }
        try {
            node
                .invoke({
                method: 'boundingClientRect',
                success: (value) => {
                    const rect = value;
                    resolve([rect.top, rect.left, rect.bottom, rect.right, rect.width, rect.height].every(Number.isFinite)
                        ? rect
                        : undefined);
                },
                fail: () => resolve(undefined),
            })
                .exec();
        }
        catch {
            resolve(undefined);
        }
    });
}
function useStickyController({ offsetTop = 0, zIndex = 1, scrollTop, children, className = '', style, }, ref) {
    const id = useStickyId(), anchor = useRef(null), box = useContext(BoxContext);
    const [size, setSize] = useState({ width: 0, height: 0 }), [placement, setPlacement] = useState({ position: 'relative', top: 0 });
    const refresh = useRef(null);
    useImperativeHandle(ref, () => ({
        refresh() {
            'background only';
            refresh.current?.();
        },
    }), []);
    const offset = Number.isFinite(offsetTop) ? offsetTop : 0, layer = Number.isFinite(zIndex) ? zIndex : 1;
    useEffect(() => {
        let disposed = false, running = false, again = false, timer;
        const observers = [];
        const request = () => {
            'background only';
            if (disposed)
                return;
            if (running) {
                again = true;
                return;
            }
            if (timer === undefined)
                timer = setTimeout(() => {
                    'background only';
                    timer = undefined;
                    void update();
                }, 16);
        };
        const update = async () => {
            'background only';
            if (disposed || running)
                return;
            running = true;
            try {
                const [rect, boundary] = await Promise.all([
                    measure(anchor.current),
                    box ? measure(box.node.current) : Promise.resolve(undefined),
                ]);
                if (disposed || !rect || rect.width <= 0)
                    return;
                let next = { position: 'relative', top: 0 };
                if (size.height > 0 && rect.top <= offset && (!boundary || boundary.height > size.height)) {
                    next =
                        boundary && boundary.bottom <= offset + size.height
                            ? { position: 'absolute', top: boundary.bottom - rect.top - size.height }
                            : { position: 'fixed', top: offset, left: rect.left };
                }
                setPlacement((previous) => previous.position === next.position &&
                    Math.abs(previous.top - next.top) < 0.5 &&
                    Math.abs((previous.left ?? 0) - (next.left ?? 0)) < 0.5
                    ? previous
                    : next);
            }
            finally {
                running = false;
                if (again && !disposed) {
                    again = false;
                    request();
                }
            }
        };
        refresh.current = request;
        const observe = (target) => {
            'background only';
            // Omit thresholds to use the native [0] default. An empty list never
            // crosses a threshold on Android, so scrolling would not update Sticky.
            if (typeof lynx.createIntersectionObserver !== 'function')
                return;
            try {
                const observer = lynx.createIntersectionObserver({ componentId: '' });
                observer.relativeToViewport({ top: -(offset + Math.max(size.height, 1)) });
                observer.observe(`#${target}-sentinel`, request);
                observers.push(observer);
            }
            catch {
                /* Explicit scrollTop updates remain available on hosts without observers. */
            }
        };
        if (id)
            observe(id);
        if (box?.id)
            observe(box.id);
        void update();
        return () => {
            disposed = true;
            clearTimeout(timer);
            if (refresh.current === request)
                refresh.current = null;
            for (const observer of observers)
                observer.disconnect();
        };
    }, [id, offset, size.width, size.height, box?.id, box?.revision]);
    useEffect(() => {
        if (Number.isFinite(scrollTop))
            void refresh.current?.();
    }, [scrollTop]);
    return { id, anchor, className, placement, size, style, layer, setSize, children };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const StickyRoot = forwardRef(function StickyRoot({ render, ...props }, ref) {
    const state = useStickyController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const StickyFrame = createViewPart('StickyFrame');
export const StickySentinel = createViewPart('StickySentinel');
export const StickyContainer = createViewPart('StickyContainer');
export const StickyContent = createViewPart('StickyContent');
export const StickyContentMeasure = createViewPart('StickyContentMeasure');
export const StickyBoxFrame = createViewPart('StickyBoxFrame');
export const StickyBoxMeasure = createViewPart('StickyBoxMeasure');
