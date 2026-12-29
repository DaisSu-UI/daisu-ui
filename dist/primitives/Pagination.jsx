import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import { paginationState } from '../paginationModel.js';
function usePaginationController({ value, defaultValue = 1, onChange, total, totalPage, pageSize = 10, prevText, nextText, showIcon = false, showMessage = false, hideIfOnePage = true, buttonVariant = 'text', renderPrev, renderNext, renderSize, renderMessage, className = '', }) {
    const { t: localeText } = useLocale();
    prevText ??= localeText('pagination.prev');
    nextText ??= localeText('pagination.next');
    const [inner, setInner] = useState(defaultValue);
    const state = paginationState(value ?? inner, total, totalPage, pageSize);
    const change = (next) => {
        'background only';
        if (next < 1 || next > state.pages || next === state.page)
            return;
        if (value === undefined)
            setInner(next);
        onChange?.(next);
    };
    const renderState = {
        value: state.page,
        totalPage: state.pages,
        total: state.total,
        pageSize: state.pageSize,
        prev: () => {
            'background only';
            change(state.page - 1);
        },
        next: () => {
            'background only';
            change(state.page + 1);
        },
    };
    if (hideIfOnePage && state.pages === 1)
        return null;
    const variant = buttonVariant === 'base' ? 'solid' : buttonVariant;
    return {
        className,
        renderPrev,
        renderState,
        variant,
        showIcon,
        prevText,
        state,
        renderSize,
        renderNext,
        nextText,
        showMessage,
        renderMessage,
        localeText,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function PaginationRoot({ render, ...props }) {
    const state = usePaginationController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const PaginationFrame = createViewPart('PaginationFrame');
export const PaginationContent = createViewPart('PaginationContent');
export const PaginationArrow = createViewPart('PaginationArrow');
export const PaginationSize = createViewPart('PaginationSize');
export const PaginationCurrent = createTextPart('PaginationCurrent');
export const PaginationSeparator = createTextPart('PaginationSeparator');
export const PaginationTotal = createTextPart('PaginationTotal');
export const PaginationMessage = createTextPart('PaginationMessage');
