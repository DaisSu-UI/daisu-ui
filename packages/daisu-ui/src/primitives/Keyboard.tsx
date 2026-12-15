import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart } from './parts.js';

import { useContext, useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { FormFieldContext } from '../formContext.js';
import {
  keyboardAppend,
  keyboardDigits,
  keyboardKeys,
  keyboardPrecisionLimitsKey,
  shuffleKeyboardDigits,
} from '../keyboardModel.js';
import type { CarKeyboardLang, KeyboardKey } from '../keyboardModel.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';

import type { KeyboardProps } from '../Keyboard.js';
function useKeyboardController({
  visible = false,
  onVisibleChange,
  value,
  defaultValue = '',
  onChange,
  mode = 'default',
  title,
  extraKey,
  maxlength = Infinity,
  precision,
  showDeleteKey = true,
  deleteText = '',
  closeText = '',
  closeButtonLoading = false,
  randomKeyOrder = false,
  carLang,
  onCarLangChange,
  autoSwitchLang = false,
  modal = false,
  hideOnClickOutside = true,
  lockScroll = true,
  safeAreaInsetBottom = true,
  safeAreaBottom = 0,
  zIndex = 100,
  rootPortal = false,
  disabled: disabledProp,
  enableHapticFeedback = false,
  hapticFeedbackType,
  onInput,
  onDelete,
  onClose,
  className = '',
  style,
}: KeyboardProps) {
  const field = useContext(FormFieldContext),
    disabled = disabledProp ?? field?.disabled ?? false;
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const decimalPlaces = mode !== 'car' && typeof precision === 'number' && Number.isFinite(precision)
    ? Math.max(0, Math.trunc(precision)) : undefined;
  const [inner, setInner] = useState(defaultValue),
    [language, setLanguage] = useState<CarKeyboardLang>('zh'),
    [digits, setDigits] = useState<readonly string[]>(keyboardDigits);
  const current = value ?? inner,
    lang = carLang ?? language,
    latest = useRef(current);
  latest.current = current;
  // Randomness belongs on the background thread, once per opening/configuration.
  useEffect(() => {
    if (visible) setDigits(randomKeyOrder ? shuffleKeyboardDigits() : keyboardDigits);
  }, [visible, randomKeyOrder]);
  const changeLanguage = (next: CarKeyboardLang) => {
    'background only';
    if (carLang === undefined) setLanguage(next);
    onCarLangChange?.(next);
  };
  const close = () => {
    'background only';
    if (!visible) return;
    onVisibleChange?.(false);
    onClose?.();
  };
  const commit = (next: string) => {
    'background only';
    if (value === undefined) {
      latest.current = next;
      setInner(next);
    }
    onChange?.(next);
  };
  const press = (item: KeyboardKey) => {
    'background only';
    if (!visible || disabled || item.type === 'blank') return;
    if (item.type === 'close' && closeButtonLoading) return;
    if (keyboardPrecisionLimitsKey(latest.current, item, decimalPlaces)) return;
    if (enableHapticFeedback) void feedback();
    if (item.type === 'close') {
      close();
      return;
    }
    if (item.type === 'extra') {
      if (!item.text) {
        close();
        return;
      }
      if (mode === 'car' && (item.text === 'ABC' || item.text === '省份')) {
        changeLanguage(lang === 'zh' ? 'en' : 'zh');
        return;
      }
    }
    if (item.type === 'delete') {
      const next = Array.from(latest.current).slice(0, -1).join('');
      onDelete?.();
      commit(next);
      if (mode === 'car' && carLang === undefined && autoSwitchLang && !next) changeLanguage('zh');
      return;
    }
    const next = keyboardAppend(latest.current, item.text, maxlength);
    if (next === latest.current) return;
    onInput?.(item.text);
    commit(next);
    if (mode === 'car' && carLang === undefined && autoSwitchLang && Array.from(next).length === 1)
      changeLanguage('en');
  };
  const headerClose = !!closeText && mode !== 'custom',
    header = (title !== undefined && title !== '') || headerClose;
  const safe =
    safeAreaInsetBottom && Number.isFinite(safeAreaBottom) ? Math.max(0, safeAreaBottom) : 0;
  const keys = keyboardKeys(mode, digits, extraKey, showDeleteKey, deleteText, lang);

  return {
    visible,
    onVisibleChange,
    onClose,
    zIndex,
    hideOnClickOutside,
    modal,
    lockScroll,
    rootPortal,
    disabled,
    className,
    safe,
    style,
    header,
    title,
    headerClose,
    close,
    closeText,
    mode,
    keys,
    isKeyLimited: (item: KeyboardKey) => keyboardPrecisionLimitsKey(current, item, decimalPlaces),
    press,
    showDeleteKey,
    deleteText,
    closeButtonLoading,
  } as const;
}
export type KeyboardRootState = NonNullable<ReturnType<typeof useKeyboardController>>;
export type KeyboardRootProps = KeyboardProps & { render: (state: KeyboardRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function KeyboardRoot({ render, ...props }: KeyboardRootProps) {
  const state = useKeyboardController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const KeyboardKeyWrap = createViewPart('KeyboardKeyWrap');
export const KeyboardKeyPart = createViewPart('KeyboardKeyPart');
export const KeyboardFrame = createViewPart('KeyboardFrame');
export const KeyboardHeader = createViewPart('KeyboardHeader');
export const KeyboardTitle = createViewPart('KeyboardTitle');
export const KeyboardClose = createViewPart('KeyboardClose');
export const KeyboardBody = createViewPart('KeyboardBody');
export const KeyboardKeys = createViewPart('KeyboardKeys');
export const KeyboardSidebar = createViewPart('KeyboardSidebar');
