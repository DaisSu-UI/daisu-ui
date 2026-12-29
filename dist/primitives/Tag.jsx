import { createInputPart, createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import { useConfigProvider } from '../configContext.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const palette = {
    default: 'var(--cso-ui-font-secondary)',
    primary: 'var(--cso-ui-primary)',
    danger: 'var(--cso-ui-danger)',
    warning: 'var(--cso-ui-warning)',
    alert: 'var(--cso-ui-alert)',
    success: 'var(--cso-ui-success)',
    volcano: '#fd5c1c',
    lightblue: '#1cb2fd',
    cyan: '#22b8cf',
    pink: '#ff357c',
    purple: '#8059f3',
};
function useTagController({ type, tone, size: sizeProp, variant, plain, label = '', children, icon = '', iconSlot, add, color, bgColor, round: roundProp, mark = false, closable = false, dynamic = false, onTap, onClose, onConfirm, className = '', style, }) {
    const { t: localeText } = useLocale();
    const config = useConfigProvider().tag;
    const size = sizeProp ?? config.size ?? 'default', round = roundProp ?? config.round ?? false;
    const [editing, setEditing] = useState(false);
    const effectiveType = type ?? (tone === 'info' ? 'primary' : tone === 'neutral' ? 'default' : tone) ?? 'default';
    const effectiveVariant = variant ?? (plain !== undefined ? (plain ? 'plain' : 'dark') : (config.variant ?? 'dark'));
    const content = children ?? label;
    const glyphSize = size === 'small' ? 11 : size === 'large' || size === 'extra-large' ? 14 : 12;
    const outlined = effectiveVariant === 'plain' || effectiveVariant === 'dashed';
    const foreground = { color };
    const rootStyle = {
        ...foreground,
        ...(bgColor && (effectiveVariant === 'dark' || effectiveVariant === 'light')
            ? { backgroundColor: bgColor }
            : {}),
        ...style,
    };
    const semantic = ['primary', 'success', 'warning', 'alert', 'danger'].includes(effectiveType);
    const glyphColor = color || (effectiveType === 'default'
        ? 'var(--cso-ui-font-primary)'
        : semantic
            ? `var(--cso-ui-${effectiveVariant === 'dark' ? `on-${effectiveType}` : `${effectiveType}-text`})`
            : effectiveVariant === 'dark' ? '#fff' : palette[effectiveType]);
    const tap = () => {
        'background only';
        if (dynamic) {
            setEditing(true);
            return;
        }
        onTap?.();
    };
    const finish = (value) => {
        'background only';
        setEditing(false);
        if (value !== undefined)
            onConfirm?.({ value });
    };
    return {
        glyphSize,
        glyphColor,
        color,
        effectiveType,
        effectiveVariant,
        size,
        round,
        mark,
        dynamic,
        editing,
        className,
        rootStyle,
        tap,
        onTap,
        localeText,
        content,
        outlined,
        bgColor,
        finish,
        add,
        foreground,
        iconSlot,
        icon,
        closable,
        onClose,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function TagRoot({ render, ...props }) {
    const state = useTagController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const TagInput = createInputPart('TagInput');
export const TagGlyph = createViewPart('TagGlyph');
export const TagFrame = createViewPart('TagFrame');
export const TagBorder = createViewPart('TagBorder');
export const TagContent = createViewPart('TagContent');
export const TagLabel = createTextPart('TagLabel');
export const TagIcon = createViewPart('TagIcon');
export const TagClose = createViewPart('TagClose');
