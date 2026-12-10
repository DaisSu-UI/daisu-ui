import { createViewPart } from './parts.js';
import type { ChoiceStyle } from '../choice.js';

import { createContext, useContext } from '@lynx-js/react';
import { choiceDefaults } from '../choice.js';
import type { ChoiceValue } from '../choice.js';
import { FormFieldContext } from '../formContext.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';

import type { ReactNode } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const Context = createContext<
  | {
      props: ChoiceStyle;
      value: ChoiceValue | null | undefined;
      select: (value: ChoiceValue) => boolean;
    }
  | undefined
>(undefined);
import type { RadioProps, RadioGroupProps } from '../Radio.js';
function useRadioController(props: RadioProps) {
  const group = useContext(Context),
    field = useContext(FormFieldContext);
  const merged = {
    ...choiceDefaults(group?.props),
    ...Object.fromEntries(Object.entries(props).filter(([, v]) => v !== undefined && v !== null)),
  };
  const disabled = !!field?.disabled || !!merged.disabled,
    readonly = !!merged.readonly,
    checked = Object.is(group?.value, props.value);
  const feedback = useComponentHapticFeedback({ ...merged, enableHapticFeedback: group?.props.enableHapticFeedback !== false && merged.enableHapticFeedback !== false }, true);
  const tap = () => {
    'background only';
    if (!disabled && !readonly && group?.select(props.value)) void feedback();
  };
  return { merged, disabled, readonly, checked, tap } as const;
}
export type RadioRootState = NonNullable<ReturnType<typeof useRadioController>>;
export type RadioRootProps = RadioProps & { render: (state: RadioRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function RadioRoot({ render, ...props }: RadioRootProps) {
  const state = useRadioController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

import { useRef, useState } from '@lynx-js/react';

function useRadioGroupController<T extends ChoiceValue = ChoiceValue>(props: RadioGroupProps<T>) {
  const {
    value,
    defaultValue,
    allowUncheck = false,
    onChange,
    children,
    className = '',
    style,
    direction = 'vertical',
  } = props;
  const [inner, setInner] = useState<ChoiceValue | null | undefined>(defaultValue),
    field = useContext(FormFieldContext),
    current = value === undefined ? inner : value;
  const latest = useRef(current);
  latest.current = current;
  const select = (next: ChoiceValue) => {
    'background only';
    const changed = Object.is(latest.current, next) ? (allowUncheck ? null : next) : next;
    if (changed === latest.current) return false;
    if (value === undefined) {
      latest.current = changed;
      setInner(changed);
    }
    onChange?.(changed as T | null);
    return true;
  };

  return { props, field, current, select, direction, className, style, children } as const;
}
export type RadioGroupRootState<T extends ChoiceValue = ChoiceValue> = ReturnType<
  typeof useRadioGroupController<T>
>;
export type RadioGroupRootProps<T extends ChoiceValue = ChoiceValue> = RadioGroupProps<T> & {
  render: (state: RadioGroupRootState<T>) => ReactNode;
};
export function RadioGroupRoot<T extends ChoiceValue = ChoiceValue>({
  render,
  ...props
}: RadioGroupRootProps<T>) {
  const state = useRadioGroupController<T>(props);
  return (
    <Context.Provider
      value={{
        props: { ...state.props, disabled: state.props.disabled ?? state.field?.disabled },
        value: state.current,
        select: state.select,
      }}
    >
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    </Context.Provider>
  );
}

export const RadioGroupFrame = createViewPart('RadioGroupFrame');
