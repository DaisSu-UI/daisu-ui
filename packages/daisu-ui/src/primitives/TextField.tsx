import { createViewPart, createTextareaPart, createInputPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import {
  forwardRef,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { FormFieldContext } from '../formContext.js';
import { useConfigProvider } from '../configContext.js';

import { nativeTextMaxLength } from '../nativeTextInput.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const textValue = (value: string | number | undefined) =>
  value === undefined ? '' : String(value);
export const nonnegative = (n: number, fallback: number) =>
  Number.isFinite(n) ? Math.max(0, n) : fallback;
import type { InternalTextFieldProps, TextFieldEvent, TextFieldRef } from '../TextField.js';
function useTextFieldController(
  {
    value,
    defaultValue = '',
    onChange,
    onInput,
    placeholder,
    maxlength = -1,
    disabled: disabledProp,
    readonly = false,
    clearable = false,
    clearTrigger = 'always',
    focusWhenClear = true,
    error: errorProp,
    compact: compactProp,
    alignRight = false,
    prefixIcon,
    suffixIcon,
    prefix,
    suffix,
    showWordLimit = false,
    focus,
    confirmType,
    confirmHold = false,
    avoidKeyboard = true,
    cursorSpacing = 0,
    softInputMode = 'nothing',
    holdKeyboard = false,
    selectionStart,
    selectionEnd,
    placeholderColor,
    inputFilter,
    showSoftInputOnFocus = true,
    ignoreCompositionEvent = true,
    onFocus,
    onBlur,
    onConfirm,
    onClear,
    onClickPrefixIcon,
    onClickSuffixIcon,
    onTap,
    onKeyboardHeightChange,
    className = '',
    inputClassName = '',
    style,
    multiline = false,
    type = 'text',
    textAlign,
    showPassword = false,
    autoHeight = false,
    height = 150,
    minHeight = 20,
    maxHeight,
    maxlines = 2147483647,
    onLineChange,
  }: InternalTextFieldProps,
  ref: Ref<TextFieldRef>,
) {
  const { t: localeText } = useLocale();
  const { keyboardAvoidance } = useConfigProvider();
  placeholder ??= localeText('common.inputPlaceholder');
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false,
    error = errorProp ?? field?.error ?? false,
    compact = compactProp ?? field?.compact ?? false;
  const [inner, setInner] = useState(textValue(defaultValue)),
    [focused, setFocused] = useState(false),
    [visiblePassword, setVisiblePassword] = useState(false);
  const [composing, setComposing] = useState(false),
    [measuredHeight, setMeasuredHeight] = useState(20);
  const [editVersion, setEditVersion] = useState(0);
  const text = composing ? inner : textValue(value ?? inner);
  const initial = useRef(text),
    native = useRef<NodesRef | null>(null),
    nativeValue = useRef(initial.current);
  const editRevision = useRef(0);
  const lastInputAt = useRef(-Infinity);
  const blurTimer = useRef<ReturnType<typeof setTimeout>>();
  const blocked = disabled || readonly;
  const writeNative = (next: string) => {
    'background only';
    nativeValue.current = next;
    native.current?.invoke({ method: 'setValue', params: { value: next } }).exec();
  };
  const requestFocus = () => {
    'background only';
    if (!disabled) native.current?.invoke({ method: 'focus' }).exec();
  };
  const requestBlur = () => {
    'background only';
    native.current?.invoke({ method: 'blur' }).exec();
  };
  const setSelection = (start: number, end: number) => {
    'background only';
    const from = Math.max(0, Math.min(text.length, Math.trunc(start))),
      to = Math.max(from, Math.min(text.length, Math.trunc(end)));
    if (Number.isFinite(from) && Number.isFinite(to))
      native.current
        ?.invoke({
          method: 'setSelectionRange',
          params: { selectionStart: from, selectionEnd: to },
        })
        .exec();
  };
  useImperativeHandle(
    ref,
    () => ({ focus: requestFocus, blur: requestBlur, setSelectionRange: setSelection }),
    [disabled, text],
  );
  useEffect(() => {
    if (composing || editVersion !== editRevision.current || nativeValue.current === text) return;
    const editor = native.current;
    if (!editor) return;
    const observedValue = nativeValue.current;
    let cancelled = false;
    const reconcile = () => {
      'background only';
      if (editVersion !== editRevision.current) return;
      const apply = () => {
        'background only';
        if (!cancelled && native.current === editor && editVersion === editRevision.current)
          writeNative(text);
      };
      editor.invoke({
        method: 'getValue',
        success: (result: TextFieldEvent) => {
          'background only';
          // The editor can already contain another keystroke whose event is still in flight.
          if (result?.value === observedValue && !result.isComposing) apply();
        },
        fail: apply,
      }).exec();
    };
    // Give a focused editor's latest input time to receive its controlled update.
    const delay = focused ? 100 - (Date.now() - lastInputAt.current) : 0;
    const timer = delay > 0 ? setTimeout(reconcile, delay) : undefined;
    if (timer === undefined) reconcile();
    return () => {
      cancelled = true;
      clearTimeout(timer);
    };
  }, [text, composing, editVersion, focused]);
  useEffect(() => {
    if (focus === true) requestFocus();
    else if (focus === false) requestBlur();
  }, [focus, disabled]);
  useEffect(() => {
    if (selectionStart !== undefined && selectionEnd !== undefined)
      setSelection(selectionStart, selectionEnd);
  }, [selectionStart, selectionEnd, text]);
  useEffect(() => () => clearTimeout(blurTimer.current), []);
  const change = (event: { detail: TextFieldEvent }) => {
    'background only';
    if (blocked) return;
    const detail = event.detail;
    nativeValue.current = detail.value;
    lastInputAt.current = Date.now();
    setInner(detail.value);
    setEditVersion(++editRevision.current);
    setComposing(!!detail.isComposing);
    if (native.current) keyboardAvoidance?.onInput?.(native.current);
    if (ignoreCompositionEvent && detail.isComposing) return;
    onInput?.(detail);
    onChange?.(detail.value);
  };
  const clear = () => {
    'background only';
    if (blocked || !text) return;
    clearTimeout(blurTimer.current);
    lastInputAt.current = -Infinity;
    setComposing(false);
    setInner('');
    setEditVersion(++editRevision.current);
    writeNative('');
    if (native.current) keyboardAvoidance?.onInput?.(native.current);
    onInput?.({ value: '' });
    onChange?.('');
    onClear?.();
    if (focusWhenClear) requestFocus();
  };
  const canClear = clearable && !blocked;
  const showClear = canClear && text.length > 0 && (clearTrigger === 'always' || focused);
  const count = showWordLimit && !showPassword && type !== 'password' && Number.isFinite(maxlength) && maxlength >= 0;
  const textareaHeight = autoHeight
    ? Math.min(
        maxHeight === undefined ? Infinity : nonnegative(maxHeight, Infinity),
        Math.max(nonnegative(minHeight, 20), measuredHeight),
      )
    : nonnegative(height, 150);
  const common = {
    ref: native,
    // Native and Web use different mount attributes. Both remain stable so
    // accepted typing is never rewritten; controlled changes use setValue.
    'default-value': initial.current,
    value: initial.current,
    placeholder,
    maxlength: nativeTextMaxLength(maxlength),
    disabled,
    readonly,
    'input-filter': inputFilter,
    'confirm-type': confirmType ?? (multiline ? undefined : 'done'),
    'confirm-enter': confirmHold,
    'hold-keyboard': holdKeyboard,
    'show-soft-input-on-focus': showSoftInputOnFocus,
    'set-soft-input-mode': keyboardAvoidance ? 'nothing' : softInputMode,
    'avoid-keyboard': keyboardAvoidance ? false : avoidKeyboard,
    'avoid-keyboard-spacing': `${nonnegative(cursorSpacing, 0)}px`,
    bindinput: change,
    bindfocus: (event: { detail: TextFieldEvent }) => {
      'background only';
      clearTimeout(blurTimer.current);
      setFocused(true);
      if (native.current) keyboardAvoidance?.onFocus?.(native.current);
      onFocus?.(event.detail);
    },
    bindblur: (event: { detail: TextFieldEvent }) => {
      'background only';
      clearTimeout(blurTimer.current);
      if (clearTrigger === 'focus' && clearable)
        blurTimer.current = setTimeout(() => setFocused(false), 120);
      else setFocused(false);
      if (native.current) keyboardAvoidance?.onBlur?.(native.current);
      onBlur?.(event.detail);
      field?.onBlur();
    },
    bindconfirm: (event: { detail: TextFieldEvent }) => {
      'background only';
      if (!blocked) onConfirm?.(event.detail);
    },
    bindkeyboardheightchange: onKeyboardHeightChange || keyboardAvoidance
      ? (event: { detail: { height: number } }) => {
          'background only';
          keyboardAvoidance?.onKeyboardHeightChange?.(event.detail);
          onKeyboardHeightChange?.(event.detail);
        }
      : undefined,
    className: inputClassName,
  };
  const lineBinding = onLineChange
    ? {
        bindline: (event: { detail: { line: number } }) => {
          'background only';
          onLineChange({ lineCount: event.detail.line });
        },
      }
    : {};
  return {
    multiline,
    compact,
    disabled,
    readonly,
    error,
    className,
    style,
    placeholderColor,
    onTap,
    prefix,
    prefixIcon,
    onClickPrefixIcon,
    common,
    type,
    maxlines,
    textareaHeight,
    textAlign,
    alignRight,
    lineBinding,
    showPassword,
    visiblePassword,
    autoHeight,
    setMeasuredHeight,
    text,
    canClear,
    showClear,
    clear,
    localeText,
    setVisiblePassword,
    suffix,
    suffixIcon,
    onClickSuffixIcon,
    count,
    maxlength,
  } as const;
}
export type TextFieldRootState = NonNullable<ReturnType<typeof useTextFieldController>>;
export type TextFieldRootProps = InternalTextFieldProps & {
  render: (state: TextFieldRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const TextFieldRoot = forwardRef<TextFieldRef, TextFieldRootProps>(function TextFieldRoot(
  { render, ...props },
  ref,
) {
  const state = useTextFieldController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const TextFieldFrame = createViewPart('TextFieldFrame');
export const TextFieldBody = createViewPart('TextFieldBody');
export const TextFieldPrefix = createViewPart('TextFieldPrefix');
export const TextFieldEditor = createViewPart('TextFieldEditor');
export const TextFieldTextarea = createTextareaPart('TextFieldTextarea');
export const TextFieldInput = createInputPart('TextFieldInput');
export const TextFieldMirror = createViewPart('TextFieldMirror');
export const TextFieldMirrorLine = createTextPart('TextFieldMirrorLine');
export const TextFieldFooter = createViewPart('TextFieldFooter');
export const TextFieldClear = createViewPart('TextFieldClear');
export const TextFieldEye = createViewPart('TextFieldEye');
export const TextFieldSuffix = createViewPart('TextFieldSuffix');
export const TextFieldCount = createTextPart('TextFieldCount');
