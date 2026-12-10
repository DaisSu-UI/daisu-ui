import {
  SearchGlyph,
  SearchFrame,
  SearchBlock,
  SearchOutline,
  SearchPrefix,
  SearchField,
  SearchEditArea,
  SearchCover,
  SearchPlaceholder,
  SearchClear,
  SearchInputSuffix,
  SearchSuffix,
  SearchCancel,
} from './primitives/Search.js';
import { SearchRoot } from './primitives/Search.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { Input } from './Input.js';
import type { InputProps, InputRef, TextFieldEvent } from './Input.js';
export type SearchRef = InputRef;
import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';

export type SearchProps = GlassEffectProps & {
  value?: string;
  defaultValue?: string;
  onChange?: (event: { value: string }) => void;
  type?: InputProps['type'];
  placeholder?: string;
  cancelTxt?: string;
  variant?: 'plain' | 'filled' | 'light';
  hideCancel?: boolean;
  disabled?: boolean;
  maxlength?: number | string;
  placeholderLeft?: boolean;
  focus?: boolean;
  focusWhenClear?: boolean;
  placeholderColor?: string;
  prefix?: ReactNode;
  inputSuffix?: ReactNode;
  suffix?: ReactNode;
  onSearch?: (event: { value: string }) => void;
  onCancel?: (event: { value: string }) => void;
  onClear?: () => void;
  onFocus?: (event: TextFieldEvent) => void;
  onBlur?: (event: TextFieldEvent) => void;
  onTap?: () => void;
  inputClassName?: string;
  className?: string;
  style?: CSSProperties;
};
const content = (node: ReactNode) =>
  typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
function Glyph({ clear = false }: { clear?: boolean }) {
  const name = clear ? 'close-circle-fill' : 'search-line';
  return (
    <SearchGlyph className={`ui-search-glyph ${clear ? 'ui-search-clear-glyph' : ''}`}>
      <Icon
        name={name}
        size={clear ? 20 : 18}
        color={clear ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-regular)'}
        className="ui-search-glyph-light"
      />
      <Icon
        name={name}
        size={clear ? 20 : 18}
        color={clear ? 'var(--cso-ui-disabled-text)' : 'var(--cso-ui-text-regular)'}
        className="ui-search-glyph-dark"
      />
    </SearchGlyph>
  );
}
export const Search = forwardRef<SearchRef, SearchProps>(function Search(props, ref) {
  const isGlass = props.effect === 'glass';
  return (
    <SearchRoot
      {...props}
      ref={ref}
      render={({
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
      }) => (
        <SearchFrame
          className={`ui-search ui-search-${variant} ${isGlass ? 'ui-search-glass' : ''} ${disabled ? 'ui-search-disabled' : ''} ${className}`}
          style={style}
        >
          <SearchBlock
            className="ui-search-block"
            bindtap={() => {
              'background only';
              if (disabled) onTap?.();
            }}
          >
            {isGlass ? <GlassBackdrop glass={props.glass} /> : null}
            {variant === 'plain' && !isGlass ? (
              <SearchOutline className="ui-search-outline" user-interaction-enabled={false} native-interaction-enabled={false} />
            ) : null}
            {prefix !== undefined ? (
              <SearchPrefix className="ui-search-prefix">{content(prefix)}</SearchPrefix>
            ) : null}
            <SearchField className="ui-search-field">
              {!cover ? <Glyph /> : null}
              <SearchEditArea className="ui-search-edit-area">
                <Input
                  ref={input}
                  compact
                  type={type}
                  value={text}
                  onChange={update}
                  placeholder={cover ? '' : placeholder}
                  placeholderColor={placeholderColor}
                  maxlength={Number.isFinite(limit) ? limit : -1}
                  disabled={disabled}
                  confirmType="search"
                  className="ui-search-editor"
                  inputClassName={inputClassName}
                  onFocus={(event) => {
                    'background only';
                    clearTimeout(blurTimer.current);
                    setActive(true);
                    onFocus?.(event);
                  }}
                  onBlur={(event) => {
                    'background only';
                    clearTimeout(blurTimer.current);
                    blurTimer.current = setTimeout(() => {
                      setActive(false);
                      onBlur?.(event);
                    }, 150);
                  }}
                  onConfirm={(event) => {
                    'background only';
                    if (!disabled) onSearch?.({ value: event.value });
                  }}
                />
                {cover ? (
                  <SearchCover
                    className="ui-search-cover"
                    bindtap={requestFocus}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={placeholder}
                  >
                    <Glyph />
                    <SearchPlaceholder
                      className="ui-search-placeholder"
                      text-maxline="1"
                      text-overflow="ellipsis"
                      style={placeholderColor ? { color: placeholderColor } : undefined}
                    >
                      {placeholder}
                    </SearchPlaceholder>
                  </SearchCover>
                ) : null}
              </SearchEditArea>
              {text && !disabled ? (
                <SearchClear
                  className="ui-search-clear"
                  catchtap={clear}
                  accessibility-element
                  accessibility-traits="button"
                  accessibility-label={localeText('search.clear')}
                >
                  <Glyph clear />
                </SearchClear>
              ) : null}
              {inputSuffix !== undefined ? (
                <SearchInputSuffix className="ui-search-input-suffix">
                  {content(inputSuffix)}
                </SearchInputSuffix>
              ) : null}
            </SearchField>
          </SearchBlock>
          {!hideCancel ? (
            suffix !== undefined ? (
              <SearchSuffix className="ui-search-suffix">{content(suffix)}</SearchSuffix>
            ) : (
              <SearchCancel
                className="ui-search-cancel"
                bindtap={() => {
                  'background only';
                  onCancel?.({ value: text });
                }}
              >
                {cancelTxt}
              </SearchCancel>
            )
          ) : null}
        </SearchFrame>
      )}
    />
  );
});
