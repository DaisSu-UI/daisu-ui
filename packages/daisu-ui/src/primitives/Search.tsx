import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import type { InputRef } from '../Input.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { SearchProps, SearchRef } from '../Search.js';
function useSearchController(
  {
    value,
    defaultValue = '',
    onChange,
    type = 'text',
    placeholder,
    cancelTxt,
    variant = 'plain',
    hideCancel = false,
    disabled = false,
    maxlength = -1,
    placeholderLeft = false,
    focus,
    focusWhenClear = false,
    placeholderColor,
    prefix,
    inputSuffix,
    suffix,
    onSearch,
    onCancel,
    onClear,
    onFocus,
    onBlur,
    onTap,
    inputClassName = '',
    className = '',
    style,
  }: SearchProps,
  ref: Ref<SearchRef>,
) {
  const { t: localeText } = useLocale();
  placeholder ??= localeText('common.search');
  cancelTxt ??= localeText('common.cancel');
  const [inner, setInner] = useState(defaultValue),
    [active, setActive] = useState(!!focus && !disabled);
  const text = value === undefined ? inner : value;
  const input = useRef<InputRef>(null),
    blurTimer = useRef<ReturnType<typeof setTimeout>>();
  const requestFocus = () => {
    'background only';
    if (disabled) return;
    clearTimeout(blurTimer.current);
    setActive(true);
    input.current?.focus();
  };
  const requestBlur = () => {
    'background only';
    input.current?.blur();
    setActive(false);
  };
  useImperativeHandle(
    ref,
    () => ({
      focus: requestFocus,
      blur: requestBlur,
      setSelectionRange: (start, end) => {
        'background only';
        input.current?.setSelectionRange(start, end);
      },
    }),
    [disabled],
  );
  useEffect(() => {
    if (focus === true) requestFocus();
    else if (focus === false) requestBlur();
  }, [focus, disabled]);
  useEffect(() => () => clearTimeout(blurTimer.current), []);
  const update = (next: string) => {
    'background only';
    if (disabled) return;
    setInner(next);
    onChange?.({ value: next });
  };
  const clear = () => {
    'background only';
    if (disabled || !text) return;
    update('');
    onClear?.();
    if (focusWhenClear) requestFocus();
    else requestBlur();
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
  } as const;
}
export type SearchRootState = NonNullable<ReturnType<typeof useSearchController>>;
export type SearchRootProps = SearchProps & { render: (state: SearchRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const SearchRoot = forwardRef<SearchRef, SearchRootProps>(function SearchRoot(
  { render, ...props },
  ref,
) {
  const state = useSearchController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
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
