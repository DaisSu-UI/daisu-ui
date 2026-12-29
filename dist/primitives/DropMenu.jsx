import { createViewPart, createScrollPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState, } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const MenuContext = createContext(undefined);
function useDropMenuItemController({ value, defaultValue, onChange, options = [], disabled = false, title, icon = 'caret-down', iconSize = 16, iconName = 'check', activeColor, beforeToggle, valueKey = 'value', labelKey = 'label', tipKey = 'tip', popupClassName = '', popupStyle, popupHeight, rootPortal = false, className = '', style, children, onOpen, onOpened, onClose, onClosed, }, ref) {
    const { t: localeText } = useLocale();
    const menu = useContext(MenuContext);
    if (!menu)
        throw new Error('DropMenuItem requires a DropMenu parent.');
    const id = useRef({}).current;
    const [inner, setInner] = useState(defaultValue);
    const [present, setPresent] = useState(false);
    const [hidden, setHidden] = useState(true);
    const [height, setHeight] = useState(0);
    const show = menu.active === id;
    const current = value === undefined ? inner : value;
    const selected = options.find((item) => item[valueKey] === current);
    const label = title ?? String(selected?.[labelKey] ?? '');
    const requestId = useRef(0);
    const pending = useRef(undefined);
    const latest = useRef({ menu, disabled, show, beforeToggle, rootPortal });
    latest.current = { menu, disabled, show, beforeToggle, rootPortal };
    const requestRef = useRef(() => { });
    const request = (status) => {
        'background only';
        const state = latest.current;
        if (state.disabled || pending.current === status)
            return;
        if (state.show === status) {
            requestId.current++;
            pending.current = undefined;
            return;
        }
        const sequence = ++requestId.current;
        pending.current = status;
        const ticket = status ? state.menu.claim() : undefined;
        const valid = () => sequence === requestId.current &&
            !latest.current.disabled &&
            (ticket === undefined || latest.current.menu.isCurrent(ticket));
        void (async () => {
            try {
                if (state.beforeToggle && !(await state.beforeToggle({ status })))
                    return;
                if (!valid())
                    return;
                if (status) {
                    const nextRect = await latest.current.menu.measure();
                    if (!nextRect || !valid())
                        return;
                    setPresent(true);
                    setHidden(false);
                    latest.current.menu.activate({
                        id,
                        portal: latest.current.rootPortal,
                        close: () => {
                            'background only';
                            requestRef.current(false);
                        },
                    }, nextRect);
                }
                else
                    latest.current.menu.close(id);
            }
            catch {
                /* A rejected guard cancels only this item's request. */
            }
            finally {
                if (sequence === requestId.current)
                    pending.current = undefined;
            }
        })();
    };
    requestRef.current = request;
    useEffect(() => {
        if (disabled) {
            requestId.current++;
            pending.current = undefined;
            menu.close(id);
        }
    }, [disabled]);
    useEffect(() => () => {
        requestId.current++;
        latest.current.menu.close(id);
    }, []);
    useImperativeHandle(ref, () => ({
        getShowPop: () => {
            'background only';
            return latest.current.show;
        },
        open: () => {
            'background only';
            requestRef.current(true);
        },
        close: () => {
            'background only';
            requestRef.current(false);
        },
        toggle: () => {
            'background only';
            requestRef.current(!(pending.current ?? latest.current.show));
        },
    }), []);
    const select = (option) => {
        'background only';
        const next = option[valueKey];
        if (!latest.current.show || disabled || (typeof next !== 'string' && typeof next !== 'number'))
            return;
        if (next !== current) {
            if (value === undefined)
                setInner(next);
            onChange?.({ value: next, selectedItem: option });
        }
        request(false);
    };
    return {
        present,
        menu,
        hidden,
        show,
        popupClassName,
        popupStyle,
        onOpen,
        onOpened,
        onClose,
        setHidden,
        onClosed,
        popupHeight,
        height,
        setHeight,
        children,
        options,
        valueKey,
        current,
        select,
        labelKey,
        localeText,
        activeColor,
        tipKey,
        iconName,
        disabled,
        className,
        style,
        request,
        pending,
        label,
        icon,
        iconSize,
        rootPortal,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const DropMenuItemRoot = forwardRef(function DropMenuItemRoot({ render, ...props }, ref) {
    const state = useDropMenuItemController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
function useDropMenuController({ zIndex = 12, direction = 'down', topOffset = 0, modal = true, closeOnClickModal = true, duration = 200, className = '', style, children, }) {
    const node = useRef(null);
    const [active, setActive] = useState();
    const [rect, setRect] = useState();
    const activeRef = useRef();
    const lastPortal = useRef(false);
    const generation = useRef(0);
    const measure = () => {
        'background only';
        return new Promise((resolve) => {
            if (!node.current) {
                resolve(undefined);
                return;
            }
            node.current
                .invoke({
                method: 'boundingClientRect',
                params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
                success: (result) => {
                    'background only';
                    const value = result;
                    resolve(value &&
                        typeof value.top === 'number' &&
                        typeof value.bottom === 'number' &&
                        Number.isFinite(value.top) &&
                        Number.isFinite(value.bottom)
                        ? { top: value.top, bottom: value.bottom }
                        : undefined);
                },
                fail: () => resolve(undefined),
            })
                .exec();
        });
    };
    const close = (id) => {
        'background only';
        if (activeRef.current?.id === id) {
            activeRef.current = undefined;
            setActive(undefined);
        }
    };
    useEffect(() => () => {
        generation.current++;
        activeRef.current = undefined;
    }, []);
    const context = {
        active: active?.id,
        rect,
        direction,
        topOffset,
        duration,
        zIndex,
        claim: () => {
            'background only';
            return ++generation.current;
        },
        isCurrent: (ticket) => {
            'background only';
            return ticket === generation.current;
        },
        measure,
        activate: (item, nextRect) => {
            'background only';
            lastPortal.current = item.portal;
            activeRef.current = item;
            setRect(nextRect);
            setActive(item);
        },
        close,
    };
    return {
        context,
        node,
        className,
        style,
        activeRef,
        measure,
        setRect,
        children,
        modal,
        active,
        lastPortal,
        zIndex,
        duration,
        rect,
        direction,
        topOffset,
        closeOnClickModal,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function DropMenuRoot({ render, ...props }) {
    const state = useDropMenuController(props);
    return state == null ? null : (<MenuContext.Provider value={state.context}>
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </MenuContext.Provider>);
}
export const DropMenuFrame = createViewPart('DropMenuFrame');
export const DropMenuLayer = createViewPart('DropMenuLayer');
export const DropMenuScroll = createScrollPart('DropMenuScroll');
export const DropMenuContent = createViewPart('DropMenuContent');
export const DropMenuOptions = createViewPart('DropMenuOptions');
export const DropMenuOptionPart = createViewPart('DropMenuOptionPart');
export const DropMenuOptionCopy = createViewPart('DropMenuOptionCopy');
export const DropMenuOptionLabel = createTextPart('DropMenuOptionLabel');
export const DropMenuOptionTip = createTextPart('DropMenuOptionTip');
export const DropMenuItemFrame = createViewPart('DropMenuItemFrame');
export const DropMenuTitle = createViewPart('DropMenuTitle');
export const DropMenuTitleText = createTextPart('DropMenuTitleText');
export const DropMenuArrow = createViewPart('DropMenuArrow');
