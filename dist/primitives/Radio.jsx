import { createViewPart } from "./parts.jsx";
import { createContext, useContext } from '@lynx-js/react';
import { choiceDefaults } from "../choice.jsx";
import { FormFieldContext } from '../formContext.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const Context = createContext(undefined);
function useRadioController(props) {
    const group = useContext(Context), field = useContext(FormFieldContext);
    const merged = {
        ...choiceDefaults(group?.props),
        ...Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined && v !== null)),
    };
    const disabled = !!field?.disabled || !!merged.disabled, readonly = !!merged.readonly, checked = Object.is(group?.value, props.value);
    const feedback = useComponentHapticFeedback({ ...merged, enableHapticFeedback: group?.props.enableHapticFeedback !== false && merged.enableHapticFeedback !== false }, true);
    const tap = () => {
        'background only';
        if (!disabled && !readonly && group?.select(props.value))
            void feedback();
    };
    return { merged, disabled, readonly, checked, tap };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function RadioRoot({ render, ...props }) {
    const state = useRadioController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
import { useRef, useState } from '@lynx-js/react';
function useRadioGroupController(props) {
    const { value, defaultValue, allowUncheck = false, onChange, children, className = '', style, direction = 'vertical', } = props;
    const [inner, setInner] = useState(defaultValue), field = useContext(FormFieldContext), current = value === undefined ? inner : value;
    const latest = useRef(current);
    latest.current = current;
    const select = (next) => {
        'background only';
        const changed = Object.is(latest.current, next) ? (allowUncheck ? null : next) : next;
        if (changed === latest.current)
            return false;
        if (value === undefined) {
            latest.current = changed;
            setInner(changed);
        }
        onChange?.(changed);
        return true;
    };
    return { props, field, current, select, direction, className, style, children };
}
export function RadioGroupRoot({ render, ...props }) {
    const state = useRadioGroupController(props);
    return (<Context.Provider value={{
            props: { ...state.props, disabled: state.props.disabled ?? state.field?.disabled },
            value: state.current,
            select: state.select,
        }}>
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </Context.Provider>);
}
export const RadioGroupFrame = createViewPart('RadioGroupFrame');
