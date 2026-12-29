import { createViewPart } from "./parts.jsx";
import { createContext, forwardRef, useContext, useEffect, useImperativeHandle, useRef, useState, } from '@lynx-js/react';
import { choiceDefaults } from "../choice.jsx";
import { FormFieldContext } from '../formContext.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const Context = createContext(undefined);
function useCheckboxController(props, ref) {
    const { name = '', value, defaultValue = false, trueValue = true, falseValue = false, indeterminate, onChange, } = props, group = useContext(Context), field = useContext(FormFieldContext), [inner, setInner] = useState(defaultValue);
    const merged = {
        ...choiceDefaults(group?.props),
        ...Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined && v !== null)),
    };
    const checked = group
        ? group.value.includes(name)
        : (value === undefined ? inner : value) === trueValue;
    const limit = !!group &&
        ((!!group.props.max && group.value.length >= group.props.max && !checked) ||
            ((group.props.min ?? 0) > 0 && group.value.length <= (group.props.min ?? 0) && checked));
    const disabled = !!field?.disabled || !!merged.disabled || limit, readonly = !!merged.readonly;
    const entry = { name, disabled: !!field?.disabled || !!merged.disabled, readonly };
    const feedback = useComponentHapticFeedback({ ...merged, enableHapticFeedback: group?.props.enableHapticFeedback !== false && merged.enableHapticFeedback !== false }, true);
    const context = useRef(group);
    context.current = group;
    useEffect(() => context.current?.register(entry), [name, entry.disabled, readonly]);
    const toggle = (userInteraction = true) => {
        'background only';
        if (disabled || readonly)
            return;
        if (group) {
            if (group.toggle(entry) && userInteraction)
                void feedback();
        }
        else {
            const next = checked ? falseValue : trueValue;
            const changed = !Object.is(next, value ?? inner);
            if (value === undefined)
                setInner(next);
            onChange?.({ value: next });
            if (userInteraction && changed)
                void feedback();
        }
    };
    useImperativeHandle(ref, () => ({ toggle: () => toggle(false) }), [
        checked,
        disabled,
        readonly,
        value,
        group?.value,
        trueValue,
        falseValue,
    ]);
    return { merged, checked, indeterminate, disabled, readonly, toggle };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CheckboxRoot = forwardRef(function CheckboxRoot({ render, ...props }, ref) {
    const state = useCheckboxController(props, ref);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
});
function useCheckboxGroupController(props, ref) {
    const { value, defaultValue = [], min = 0, max = 0, onChange, children, className = '', style, direction = 'vertical', } = props;
    const [inner, setInner] = useState(defaultValue), field = useContext(FormFieldContext), entries = useRef(new Map()), current = value ?? inner, latest = useRef(current);
    latest.current = current;
    const commit = (next) => {
        'background only';
        if (next.length < Math.max(0, min) || (max > 0 && next.length > max))
            return false;
        if (next.length === latest.current.length && next.every((v, i) => v === latest.current[i]))
            return false;
        if (value === undefined) {
            latest.current = next;
            setInner(next);
        }
        onChange?.({ value: next });
        return true;
    };
    const toggle = (entry) => {
        'background only';
        if (entry.disabled || entry.readonly)
            return false;
        return commit(latest.current.includes(entry.name)
            ? latest.current.filter((v) => v !== entry.name)
            : [...latest.current, entry.name]);
    };
    const register = (entry) => {
        'background only';
        const token = {};
        entries.current.set(token, entry);
        return () => {
            entries.current.delete(token);
        };
    };
    useImperativeHandle(ref, () => ({
        toggleAll(options) {
            'background only';
            if (field?.disabled || props.disabled || props.readonly)
                return;
            const config = typeof options === 'boolean' ? { checked: options } : (options ?? {});
            let next = [...latest.current];
            for (const entry of entries.current.values()) {
                if (entry.readonly || (config.skipDisabled && entry.disabled))
                    continue;
                const checked = config.checked ?? !latest.current.includes(entry.name);
                next = checked
                    ? next.includes(entry.name)
                        ? next
                        : [...next, entry.name]
                    : next.filter((v) => v !== entry.name);
            }
            commit(next);
        },
    }), [current, min, max, props.disabled, props.readonly, field?.disabled]);
    return {
        props,
        field,
        current,
        toggle,
        register,
        direction,
        className,
        style,
        children,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const CheckboxGroupRoot = forwardRef(function CheckboxGroupRoot({ render, ...props }, ref) {
    const state = useCheckboxGroupController(props, ref);
    return state == null ? null : (<Context.Provider value={{
            props: { ...state.props, disabled: state.props.disabled ?? state.field?.disabled },
            value: state.current,
            toggle: state.toggle,
            register: state.register,
        }}>
        <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
      </Context.Provider>);
});
export const CheckboxGroupFrame = createViewPart('CheckboxGroupFrame');
