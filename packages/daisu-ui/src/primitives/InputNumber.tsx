import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { FormFieldContext } from '../formContext.js';
import { useContext, useEffect, useRef, useState } from '@lynx-js/react';

import {
  addNumber,
  normalizeNumber,
  numberDisplay,
  numberDraft,
  numberRules,
  sameNumber,
} from '../inputNumberModel.js';
import type { InputNumberValue } from '../inputNumberModel.js';

import type { ReactNode } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { InputNumberProps } from '../InputNumber.js';
function useInputNumberController({
  value,
  defaultValue = 1,
  onChange,
  min = 1,
  max = Number.MAX_SAFE_INTEGER,
  step = 1,
  precision = 0,
  stepStrictly = false,
  allowNull = false,
  disabled: disabledProp,
  disableInput = false,
  disableMinus = false,
  disablePlus = false,
  withoutInput = false,
  inputWidth = 36,
  placeholder = '',
  avoidKeyboard = true,
  beforeChange,
  longPress = false,
  immediateChange = true,
  updateOnInit = true,
  inputType = 'digit',
  theme = 'default',
  round = false,
  className = '',
  style,
  onFocus,
  onBlur,
  enableHapticFeedback = false,
  hapticFeedbackType,
}: InputNumberProps) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const rules = numberRules({ min, max, step, precision, stepStrictly, allowNull });
  const [inner, setInner] = useState<InputNumberValue>(
    updateOnInit ? normalizeNumber(defaultValue, rules) : defaultValue,
  );
  const source = value === undefined ? inner : value;
  const [draft, setDraft] = useState(() => numberDisplay(source, rules, updateOnInit));
  const [settled, setSettled] = useState(0);
  const first = useRef(true),
    generation = useRef(0),
    mounted = useRef(true),
    pending = useRef<{ value: InputNumberValue; preserveDraft: boolean } | null>(null);
  const currentDraft = useRef(draft);
  const emittedEdits = useRef(new Set<number | ''>());
  const configuration = [min, max, step, precision, stepStrictly, allowNull, disabled];
  const previousConfiguration = useRef(configuration);
  const latest = useRef({
    rules,
    source,
    disabled,
    disableMinus,
    disablePlus,
    beforeChange,
    onChange,
    controlled: value !== undefined,
  });
  latest.current = {
    rules,
    source,
    disabled,
    disableMinus,
    disablePlus,
    beforeChange,
    onChange,
    controlled: value !== undefined,
  };
  const timer = useRef<ReturnType<typeof setTimeout>>(),
    repeat = useRef(false);
  const [pressDirection, setPressDirection] = useState<-1 | 1 | null>(null);
  const stop = () => {
    'background only';
    clearTimeout(timer.current);
    timer.current = undefined;
    if (mounted.current) setPressDirection(null);
  };
  const display = (next: string) => {
    'background only';
    currentDraft.current = next;
    setDraft(next);
  };
  useEffect(() => {
    const configurationChanged = configuration.some((setting, index) =>
      !Object.is(setting, previousConfiguration.current[index]),
    );
    previousConfiguration.current = configuration;
    // Do not cancel a replayed initial interaction when passive effects catch up.
    if (first.current) {
      first.current = false;
      if (updateOnInit) {
        const next = normalizeNumber(source, rules);
        if (!sameNumber(source, next)) onChange?.({ value: next });
      }
      return;
    }
    if (!configurationChanged && value !== undefined && emittedEdits.current.delete(value === '' ? '' : Number(value))) {
      return;
    }
    emittedEdits.current.clear();
    generation.current++;
    pending.current = null;
    display(numberDisplay(source, rules));
  }, [value, min, max, step, precision, stepStrictly, allowNull, disabled]);
  useEffect(() => {
    stop();
  }, [disabled, longPress, min, max, step, precision, stepStrictly]);
  useEffect(() => {
    if (settled === generation.current && settled !== 0 && value !== undefined && !sameNumber(value, currentDraft.current))
      display(numberDisplay(value, rules));
  }, [settled]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      generation.current++;
      stop();
    };
  }, []);
  const commit = async (raw: InputNumberValue, preserveDraft = false, userStep = false) => {
    'background only';
    const state = latest.current;
    if (state.disabled) return;
    const next = normalizeNumber(raw, state.rules);
    if (!preserveDraft) emittedEdits.current.clear();
    if (pending.current && sameNumber(pending.current.value, next)) {
      if (!preserveDraft) pending.current.preserveDraft = false;
      return;
    }
    const token = ++generation.current;
    pending.current = null;
    if (sameNumber(state.source, next)) {
      display(preserveDraft ? String(raw) : numberDisplay(next, state.rules));
      if (!preserveDraft) setSettled(token);
      return;
    }
    const request = { value: next, preserveDraft };
    pending.current = request;
    try {
      const decision = state.beforeChange?.(next) ?? true;
      const accepted = typeof decision === 'boolean' ? decision : await decision;
      if (!mounted.current || generation.current !== token) return;
      if (accepted) {
        if (!state.controlled) {
          latest.current.source = next;
          setInner(next);
        } else if (request.preserveDraft && latest.current.onChange) emittedEdits.current.add(next);
        // Intermediate digits can be outside the range while the user is still typing.
        display(request.preserveDraft ? String(raw) : numberDisplay(next, state.rules));
        latest.current.onChange?.({ value: next });
        if (userStep) void feedback();
      } else display(numberDisplay(latest.current.source, latest.current.rules));
    } catch {
      if (mounted.current && generation.current === token)
        display(numberDisplay(latest.current.source, latest.current.rules));
    } finally {
      if (mounted.current && generation.current === token) {
        pending.current = null;
        if (!request.preserveDraft) setSettled(token);
      }
    }
  };
  const buttonDisabled = (direction: -1 | 1) => {
    const state = latest.current,
      base = normalizeNumber(currentDraft.current, state.rules);
    if (base === '')
      return state.disabled || (direction < 0 ? state.disableMinus : state.disablePlus);
    const next = addNumber(base, direction * state.rules.step);
    return (
      state.disabled ||
      (direction < 0
        ? state.disableMinus || next < state.rules.min
        : state.disablePlus || next > state.rules.max)
    );
  };
  const changeBy = (direction: -1 | 1) => {
    'background only';
    if (buttonDisabled(direction) || pending.current !== null) return;
    const state = latest.current,
      base = normalizeNumber(currentDraft.current, state.rules);
    void commit(base === '' ? state.rules.min : addNumber(base, direction * state.rules.step), false, true);
  };
  const start = (direction: -1 | 1) => {
    'background only';
    stop();
    repeat.current = false;
    if (!longPress || buttonDisabled(direction)) return;
    setPressDirection(direction);
    const tick = () => {
      'background only';
      repeat.current = true;
      changeBy(direction);
      timer.current = setTimeout(tick, 250);
    };
    timer.current = setTimeout(tick, 600);
  };
  const tap = (direction: -1 | 1) => {
    'background only';
    stop();
    if (repeat.current) {
      repeat.current = false;
      return;
    }
    changeBy(direction);
  };
  const edit = (text: string) => {
    'background only';
    if (disabled || disableInput) return;
    generation.current++;
    pending.current = null;
    const clean = numberDraft(text, rules.precision);
    display(clean);
    if (!immediateChange || clean === '-' || clean.endsWith('.') || (clean === '' && !allowNull))
      return;
    void commit(clean, true);
  };
  return {
    buttonDisabled,
    localeText,
    tap,
    start,
    stop,
    pressDirection,
    theme,
    disabled,
    round,
    withoutInput,
    className,
    style,
    inputType,
    inputWidth,
    draft,
    edit,
    disableInput,
    placeholder,
    avoidKeyboard,
    onFocus,
    commit,
    onBlur,
  } as const;
}
export type InputNumberRootState = NonNullable<ReturnType<typeof useInputNumberController>>;
export type InputNumberRootProps = InputNumberProps & {
  render: (state: InputNumberRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function InputNumberRoot({ render, ...props }: InputNumberRootProps) {
  const state = useInputNumberController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const InputNumberAction = createViewPart('InputNumberAction');
export const InputNumberHorizontal = createViewPart('InputNumberHorizontal');
export const InputNumberVertical = createViewPart('InputNumberVertical');
export const InputNumberDivider = createViewPart('InputNumberDivider');
export const InputNumberFrame = createViewPart('InputNumberFrame');
export const InputNumberInner = createViewPart('InputNumberInner');
