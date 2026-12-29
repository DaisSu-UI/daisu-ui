import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createScrollPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { forwardRef, useContext, useEffect, useImperativeHandle, useMemo, useRef, useState, } from '@lynx-js/react';
import { FormFieldContext } from '../formContext.js';
import { cascaderPath, normalizeCascader } from '../cascaderModel.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useCascaderController({ value, options = empty, visible, onVisibleChange, title, placeholder, checkStrictly = false, multiple = false, selectedPaths, onConfirmMultiple, confirmText, lazyLoad, valueKey, textKey, childrenKey, tipKey, isLeafKey, beforeConfirm, onChange, onConfirm, onClose, onCancel, onOpen, onLoadError, disabled: disabledProp, loading = false, loadingColor = 'var(--cso-ui-primary)', lineTheme, lineWidth, lineHeight, closeOnClickModal = true, rootPortal = false, safeAreaInsetBottom = true, safeAreaBottom = 0, zIndex = 100, className = '', style, enableHapticFeedback = true, hapticFeedbackType, }, ref) {
    const { t: localeText } = useLocale();
    const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
    title ??= localeText('common.select');
    placeholder ??= localeText('common.select');
    confirmText ??= localeText('common.confirmAction');
    const field = useContext(FormFieldContext), disabled = disabledProp ?? field?.disabled ?? false;
    const [innerVisible, setInnerVisible] = useState(false), show = visible ?? innerVisible;
    const fields = useMemo(() => ({ valueKey, textKey, childrenKey, tipKey, isLeafKey }), [valueKey, textKey, childrenKey, tipKey, isLeafKey]);
    const data = useMemo(() => normalizeCascader(options, fields), [options, fields]);
    const source = useMemo(() => ({ value, data, lazyLoad, show, disabled }), [value, data, lazyLoad, show, disabled]);
    const latestSource = useRef(source);
    latestSource.current = source;
    const [path, setPath] = useState([]), [levels, setLevels] = useState([data]), [tab, setTab] = useState(0), [busy, setBusy] = useState(false), [fetching, setFetching] = useState(false);
    const [draftPaths, setDraftPaths] = useState(selectedPaths ?? []);
    const [failed, setFailed] = useState();
    const [reload, setReload] = useState(0);
    const committedPaths = useRef(selectedPaths);
    committedPaths.current = selectedPaths;
    const generation = useRef(0), operation = useRef(0), pending = useRef(false), selection = useRef(path), callbacks = useRef({ onOpen, onLoadError });
    callbacks.current = { onOpen, onLoadError };
    const cancelLoad = useRef();
    const invalidate = () => {
        'background only';
        generation.current++;
        operation.current++;
        pending.current = false;
        cancelLoad.current?.();
        cancelLoad.current = undefined;
        setBusy(false);
        setFetching(false);
        setFailed(undefined);
    };
    const changeVisible = (next) => {
        'background only';
        if (visible === undefined)
            setInnerVisible(next);
        onVisibleChange?.(next);
    };
    const close = () => {
        'background only';
        invalidate();
        if (show) {
            changeVisible(false);
            onClose?.();
        }
    };
    const cancel = () => {
        'background only';
        if (show) {
            onCancel?.();
            close();
        }
    };
    useImperativeHandle(ref, () => ({
        open: () => {
            'background only';
            if (!show && !disabled)
                changeVisible(true);
        },
        close,
    }), [show, disabled, visible, onVisibleChange, onClose]);
    const load = (option, index, owner, ticket) => {
        'background only';
        return new Promise((resolve) => {
            let settled = false;
            const finish = (items, error) => {
                'background only';
                if (settled)
                    return;
                settled = true;
                cancelLoad.current = undefined;
                if (ticket !== operation.current || owner !== latestSource.current) {
                    resolve(undefined);
                    return;
                }
                setFetching(false);
                if (error !== undefined) {
                    if (multiple)
                        setFailed({ option, index });
                    callbacks.current.onLoadError?.(error);
                    resolve(undefined);
                }
                else
                    resolve(items === undefined ? undefined : normalizeCascader(items, fields));
            };
            cancelLoad.current?.();
            cancelLoad.current = () => {
                'background only';
                if (!settled) {
                    settled = true;
                    resolve(undefined);
                }
            };
            setFetching(true);
            if (multiple)
                setFailed(undefined);
            try {
                const result = lazyLoad?.(option, index, (items) => finish(items));
                if (result)
                    void result.catch((error) => finish(undefined, error));
            }
            catch (error) {
                finish(undefined, error);
            }
        });
    };
    useEffect(() => {
        invalidate();
        const ticket = operation.current;
        if (!show)
            return;
        if (!lazyLoad) {
            const next = cascaderPath(data, value), nextLevels = [data];
            next.forEach((item) => {
                if (!item.isLeaf && item.children?.length)
                    nextLevels.push(item.children);
            });
            selection.current = next;
            setPath(next);
            setLevels(nextLevels);
            setTab(Math.max(0, nextLevels.length - 1));
            return;
        }
        selection.current = [];
        setPath([]);
        setLevels([data]);
        setTab(0);
        void (async () => {
            let items = data.length
                ? data
                : await load(null, 0, source, ticket);
            if (!items || ticket !== operation.current || source !== latestSource.current)
                return;
            const next = [], nextLevels = [items];
            const keys = Array.isArray(value)
                ? value
                : value === undefined || value === ''
                    ? []
                    : [value];
            for (const key of keys) {
                const option = items.find((item) => item.value === key);
                if (!option)
                    break;
                next.push(option);
                if (option.isLeaf)
                    break;
                items = option.children ?? (await load(option, next.length - 1, source, ticket));
                if (!items || ticket !== operation.current || source !== latestSource.current)
                    return;
                if (!items.length)
                    break;
                nextLevels.push(items);
            }
            selection.current = next;
            setPath(next);
            setLevels(nextLevels);
            setTab(nextLevels.length - 1);
        })();
    }, [source, reload]);
    useEffect(() => {
        if (show) {
            if (multiple)
                setDraftPaths(committedPaths.current ?? []);
            callbacks.current.onOpen?.();
        }
    }, [show, multiple]);
    useEffect(() => () => {
        generation.current++;
        operation.current++;
        cancelLoad.current?.();
    }, []);
    const confirm = async (next = selection.current, userSelection = false) => {
        'background only';
        const last = next[next.length - 1];
        if (!show || !last || disabled || loading || fetching || pending.current)
            return;
        pending.current = true;
        setBusy(true);
        const ticket = ++generation.current, owner = latestSource.current;
        try {
            if (!(await (beforeConfirm?.(last.value, next) ?? true)) ||
                ticket !== generation.current ||
                owner !== latestSource.current)
                return;
            const event = {
                value: lazyLoad ? next.map((item) => item.value) : last.value,
                selectedOptions: next,
            };
            onChange?.(event);
            onConfirm?.(event);
            if (userSelection)
                void feedback();
            close();
        }
        catch {
            /* A rejection preserves the draft. */
        }
        finally {
            if (ticket === generation.current) {
                pending.current = false;
                setBusy(false);
            }
        }
    };
    const canExpand = (option) => !option.isLeaf && (option.children ? option.children.length > 0 : Boolean(lazyLoad));
    const canCheck = (option) => checkStrictly || !canExpand(option);
    const matchesPath = (left, right) => left.length === right.length && left.every((option, index) => option.value === right[index]?.value);
    const isChecked = (option, index) => draftPaths.some(entry => matchesPath(entry, [...path.slice(0, index), option]));
    const toggle = (option, index) => {
        'background only';
        if (!show || disabled || option.disabled || loading || fetching || pending.current || !canCheck(option))
            return;
        const next = [...selection.current.slice(0, index), option];
        setDraftPaths(current => current.some(entry => matchesPath(entry, next))
            ? current.filter(entry => !matchesPath(entry, next))
            : [...current, next]);
        void feedback();
    };
    const remove = (path) => {
        'background only';
        if (!show || disabled || pending.current)
            return;
        setDraftPaths(current => current.filter(entry => !matchesPath(entry, path)));
        void feedback();
    };
    const confirmMultiple = () => {
        'background only';
        if (!show || disabled || loading || fetching || pending.current)
            return;
        pending.current = true;
        onConfirmMultiple?.(draftPaths);
        close();
        pending.current = true;
    };
    const choose = async (option, index) => {
        'background only';
        if (!show || disabled || option.disabled || busy || loading || fetching || pending.current)
            return;
        if (multiple && !canExpand(option)) {
            toggle(option, index);
            return;
        }
        const ticket = ++operation.current, owner = latestSource.current;
        if (!multiple && checkStrictly && path[index]?.value === option.value) {
            const next = path.slice(0, index);
            selection.current = next;
            setPath(next);
            setLevels(levels.slice(0, index + 1));
            void feedback();
            return;
        }
        const changed = path[index]?.value !== option.value;
        const next = [...path.slice(0, index), option];
        selection.current = next;
        setPath(next);
        if (multiple)
            setLevels(levels.slice(0, index + 1));
        const children = option.isLeaf
            ? []
            : (option.children ?? (lazyLoad ? await load(option, index, owner, ticket) : []));
        if (!children || ticket !== operation.current || owner !== latestSource.current)
            return;
        if (children.length || multiple) {
            setLevels([...levels.slice(0, index + 1), children]);
            setTab(index + 1);
            if (changed)
                void feedback();
        }
        else {
            setLevels(levels.slice(0, index + 1));
            void confirm(next, changed);
        }
    };
    const retry = () => {
        'background only';
        if (!show || !failed || fetching || loading)
            return;
        if (failed.option)
            void choose(failed.option, failed.index);
        else
            setReload(current => current + 1);
    };
    return {
        show,
        cancel,
        title,
        localeText,
        checkStrictly,
        multiple,
        draftPaths,
        canExpand,
        canCheck,
        isChecked,
        toggle,
        remove,
        confirmMultiple,
        failed,
        retry,
        className,
        style,
        closeOnClickModal,
        rootPortal,
        safeAreaInsetBottom,
        safeAreaBottom,
        zIndex,
        path,
        disabled,
        confirm,
        confirmText,
        busy,
        tab,
        fetching,
        setTab,
        lineTheme,
        lineWidth,
        lineHeight,
        levels,
        placeholder,
        loading,
        choose,
        loadingColor,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CascaderRoot = forwardRef(function CascaderRoot({ render, ...props }, ref) {
    const state = useCascaderController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const empty = [];
export const CascaderConfirm = createViewPart('CascaderConfirm');
export const CascaderContent = createViewPart('CascaderContent');
export const CascaderScroll = createScrollPart('CascaderScroll');
export const CascaderOptionPart = createViewPart('CascaderOptionPart');
export const CascaderOptionContent = createViewPart('CascaderOptionContent');
export const CascaderOptionLabel = createTextPart('CascaderOptionLabel');
export const CascaderTip = createTextPart('CascaderTip');
export const CascaderLoading = createViewPart('CascaderLoading');
