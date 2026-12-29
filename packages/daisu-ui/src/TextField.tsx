import {
  TextFieldFrame,
  TextFieldBody,
  TextFieldPrefix,
  TextFieldEditor,
  TextFieldTextarea,
  TextFieldInput,
  TextFieldMirror,
  TextFieldMirrorLine,
  TextFieldClear,
  TextFieldFooter,
  TextFieldEye,
  TextFieldSuffix,
  TextFieldCount,
} from './primitives/TextField.js';
import { TextFieldRoot } from './primitives/TextField.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import { Icon } from './Icon.js';

export type TextFieldEvent = {
  value: string;
  selectionStart?: number;
  selectionEnd?: number;
  isComposing?: boolean;
};
export type TextFieldRef = {
  focus: () => void;
  blur: () => void;
  setSelectionRange: (start: number, end: number) => void;
};
export type TextFieldProps = {
  value?: string | number;
  defaultValue?: string | number;
  onChange?: (value: string) => void;
  onInput?: (event: TextFieldEvent) => void;
  placeholder?: string;
  maxlength?: number;
  disabled?: boolean;
  readonly?: boolean;
  clearable?: boolean;
  clearTrigger?: 'always' | 'focus';
  focusWhenClear?: boolean;
  error?: boolean;
  compact?: boolean;
  alignRight?: boolean;
  prefixIcon?: string;
  suffixIcon?: string;
  prefix?: ReactNode;
  suffix?: ReactNode;
  showWordLimit?: boolean;
  focus?: boolean;
  confirmType?: 'done' | 'go' | 'next' | 'search' | 'send';
  confirmHold?: boolean;
  avoidKeyboard?: boolean;
  cursorSpacing?: number;
  softInputMode?: 'unspecified' | 'nothing' | 'pan' | 'resize';
  holdKeyboard?: boolean;
  selectionStart?: number;
  selectionEnd?: number;
  placeholderColor?: string;
  inputFilter?: string;
  showSoftInputOnFocus?: boolean;
  ignoreCompositionEvent?: boolean;
  onFocus?: (event: TextFieldEvent) => void;
  onBlur?: (event: TextFieldEvent) => void;
  onConfirm?: (event: TextFieldEvent) => void;
  onClear?: () => void;
  onClickPrefixIcon?: () => void;
  onClickSuffixIcon?: () => void;
  onTap?: () => void;
  onKeyboardHeightChange?: (event: { height: number }) => void;
  className?: string;
  inputClassName?: string;
  style?: CSSProperties;
};
export type InternalTextFieldProps = TextFieldProps & {
  multiline?: boolean;
  type?: 'text' | 'number' | 'digit' | 'password' | 'tel' | 'email';
  showPassword?: boolean;
  textAlign?: 'left' | 'center' | 'right';
  autoHeight?: boolean;
  height?: number;
  minHeight?: number;
  maxHeight?: number;
  maxlines?: number;
  onLineChange?: (event: { lineCount: number }) => void;
};

const node = (content: ReactNode) =>
  typeof content === 'string' || typeof content === 'number' ? <text>{content}</text> : content;

/** Shared native editing/synchronization; browser APIs belong only in the H5 host. */
export const TextField = forwardRef<TextFieldRef, InternalTextFieldProps>(
  function TextField(props, ref) {
    return (
      <TextFieldRoot
        {...props}
        ref={ref}
        render={({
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
        }) => {
          const alignment = textAlign ?? (alignRight ? 'right' : 'left');
          const wrappedPlaceholder = !multiline && !text && common.placeholder;
          const clearAction = showClear ? (
            <TextFieldClear
              className="ui-textfield-clear"
              catchtap={clear}
              accessibility-element
              accessibility-traits="button"
              accessibility-label={localeText('input.clear')}
            >
              <Icon name="close-circle-fill" size={18} color="var(--cso-ui-text-auxiliary, var(--cso-ui-text-muted))" />
            </TextFieldClear>
          ) : null;
          const wordCount = count ? (
            <TextFieldCount className="ui-textfield-count">
              {text.length}/{maxlength}
            </TextFieldCount>
          ) : null;

          return (
            <TextFieldFrame
              className={`ui-textfield ui-${multiline ? 'textarea' : 'input'} ${compact ? 'ui-textfield-compact' : ''} ${disabled ? 'ui-textfield-disabled' : ''} ${readonly ? 'ui-textfield-readonly' : ''} ${error ? 'ui-textfield-error' : ''} ${className}`}
              style={{
                ...style,
                ...(placeholderColor ? { '--ui-textfield-placeholder': placeholderColor } : {}),
              }}
              bindtap={() => {
                'background only';
                if (!disabled) onTap?.();
              }}
            >
              <TextFieldBody className={canClear && !multiline && !compact ? 'ui-textfield-body ui-textfield-body-clearable' : 'ui-textfield-body'}>
                {prefix !== undefined ? (
                  <TextFieldPrefix className="ui-textfield-prefix">{node(prefix)}</TextFieldPrefix>
                ) : prefixIcon ? (
                  <TextFieldPrefix
                    className={`ui-textfield-prefix ${onClickPrefixIcon ? "ui-textfield-icon-action" : ""}`}
                    bindtap={() => {
                      'background only';
                      if (!disabled) onClickPrefixIcon?.();
                    }}
                  >
                    <Icon name={prefixIcon} size={18} />
                  </TextFieldPrefix>
                ) : null}
                <TextFieldEditor className="ui-textfield-editor">
                  {wrappedPlaceholder ? (
                    <view
                      className="ui-textfield-placeholder-layout"
                      user-interaction-enabled={false}
                      native-interaction-enabled={false}
                      accessibility-elements-hidden
                    >
                      <text className="ui-textfield-placeholder" style={{ textAlign: alignment }}>{wrappedPlaceholder}</text>
                    </view>
                  ) : null}
                  {multiline ? (
                    <TextFieldTextarea
                      {...common}
                      className={`ui-textfield-native ${common.className}`}
                      type={type === 'password' ? 'text' : type}
                      maxlines={maxlines}
                      style={{
                        height: `${textareaHeight}px`,
                        textAlign: alignment,
                      }}
                      {...lineBinding}
                    />
                  ) : (
                    <view className={`ui-textfield-input-layer${wrappedPlaceholder ? ' ui-textfield-input-layer-over-placeholder' : ''}`}>
                      <TextFieldInput
                        {...common}
                        className={`ui-textfield-native ${common.className}`}
                        type={showPassword ? (visiblePassword ? 'text' : 'password') : type}
                        style={{ textAlign: alignment }}
                      />
                    </view>
                  )}
                  {multiline && autoHeight ? (
                    <TextFieldMirror
                      className="ui-textfield-mirror"
                      user-interaction-enabled={false} native-interaction-enabled={false}
                      accessibility-elements-hidden
                      bindlayoutchange={(event) => {
                        'background only';
                        const height = event.detail.height;
                        if (Number.isFinite(height) && height >= 0)
                          setMeasuredHeight((previous) =>
                            Math.abs(previous - height) < 0.5 ? previous : height,
                          );
                      }}
                    >
                      {(text || common.placeholder || '').split('\n').map((line, i) => (
                        <TextFieldMirrorLine key={i} className="ui-textfield-mirror-line">
                          {line || '\u200b'}
                        </TextFieldMirrorLine>
                      ))}
                    </TextFieldMirror>
                  ) : null}
                </TextFieldEditor>
                {!multiline ? clearAction : null}
                {!multiline && showPassword && !disabled ? (
                  <TextFieldEye
                    className="ui-textfield-eye"
                    catchtap={() => {
                      'background only';
                      setVisiblePassword((v) => !v);
                    }}
                    accessibility-element
                    accessibility-traits="button"
                    accessibility-label={
                      visiblePassword
                        ? localeText('input.hidePassword')
                        : localeText('input.showPassword')
                    }
                  >
                    <Icon name={visiblePassword ? 'eye' : 'eye-invisible'} size={18} />
                  </TextFieldEye>
                ) : null}
                {suffix !== undefined ? (
                  <TextFieldSuffix className="ui-textfield-suffix">{node(suffix)}</TextFieldSuffix>
                ) : suffixIcon ? (
                  <TextFieldSuffix
                    className={`ui-textfield-suffix ${onClickSuffixIcon ? "ui-textfield-icon-action" : ""}`}
                    bindtap={() => {
                      'background only';
                      if (!disabled) onClickSuffixIcon?.();
                    }}
                  >
                    <Icon name={suffixIcon} size={18} />
                  </TextFieldSuffix>
                ) : null}
                {!multiline ? wordCount : null}
              </TextFieldBody>
              {multiline && (count || showClear) ? (
                <TextFieldFooter className={canClear ? 'ui-textfield-footer ui-textfield-footer-clearable' : 'ui-textfield-footer'}>
                  {wordCount}
                  {clearAction}
                </TextFieldFooter>
              ) : null}
            </TextFieldFrame>
          );
        }}
      />
    );
  },
);
