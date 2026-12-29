import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from "./state.jsx";
function useSearchController({ value, defaultValue = '', onChange, type = 'text', placeholder, cancelTxt, variant = 'plain', hideCancel = false, disabled = false, maxlength = -1, placeholderLeft = false, focus, focusWhenClear = false, placeholderColor, prefix, inputSuffix, suffix, onSearch, onCancel, onClear, onFocus, onBlur, onTap, inputClassName = '', className = '', style, }, ref) {
    const { t: localeText } = useLocale();
    placeholder ??= localeText('common.search');
    cancelTxt ??= localeText('common.cancel');
    const [inner, setInner] = useState(defaultValue), [active, setActive] = useState(!!focus && !disabled);
    const text = value === undefined ? inner : value;
    const input = useRef(null), blurTimer = useRef();
    const requestFocus = () => {
        'background only';
        if (disabled)
            return;
        clearTimeout(blurTimer.current);
        setActive(true);
        input.current?.focus();
    };
    const requestBlur = () => {
        'background only';
        input.current?.blur();
        setActive(false);
    };
    useImperativeHandle(ref, () => ({
        focus: requestFocus,
        blur: requestBlur,
        setSelectionRange: (start, end) => {
            'background only';
            input.current?.setSelectionRange(start, end);
        },
    }), [disabled]);
    useEffect(() => {
        if (focus === true)
            requestFocus();
        else if (focus === false)
            requestBlur();
    }, [focus, disabled]);
    useEffect(() => () => clearTimeout(blurTimer.current), []);
    const update = (next) => {
        'background only';
        if (disabled)
            return;
        setInner(next);
        onChange?.({ value: next });
    };
    const clear = () => {
        'background only';
        if (disabled || !text)
            return;
        update('');
        onClear?.();
        if (focusWhenClear)
            requestFocus();
        else
            requestBlur();
    };
    const cover = !text && !active && !placeholderLeft;
    const limit = Number(maxlength);
    return {
        variant,
        disabled,
        className,
        style,
        onTap,
        prefix,
        cover,
        input,
        type,
        text,
        update,
        placeholder,
        placeholderColor,
        limit,
        inputClassName,
        blurTimer,
        setActive,
        onFocus,
        onBlur,
        onSearch,
        requestFocus,
        clear,
        localeText,
        inputSuffix,
        hideCancel,
        suffix,
        onCancel,
        cancelTxt,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const SearchRoot = forwardRef(function SearchRoot({ render, ...props }, ref) {
    const state = useSearchController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
export const SearchGlyph = createViewPart('SearchGlyph');
export const SearchFrame = createViewPart('SearchFrame');
export const SearchBlock = createViewPart('SearchBlock');
export const SearchOutline = createViewPart('SearchOutline');
export const SearchPrefix = createViewPart('SearchPrefix');
export const SearchField = createViewPart('SearchField');
export const SearchEditArea = createViewPart('SearchEditArea');
export const SearchCover = createViewPart('SearchCover');
export const SearchPlaceholder = createTextPart('SearchPlaceholder');
export const SearchClear = createViewPart('SearchClear');
export const SearchInputSuffix = createViewPart('SearchInputSuffix');
export const SearchSuffix = createViewPart('SearchSuffix');
export const SearchCancel = createTextPart('SearchCancel');
