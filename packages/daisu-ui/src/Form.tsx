import {
  FormFrame,
  FormItemFrame,
  FormItemContent,
  FormItemPlaceholder,
  FormItemError,
} from './primitives/Form.js';
import { FormRoot, FormItemRoot } from './primitives/Form.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Cell } from './Cell.js';
import { Icon } from './Icon.js';
import { Toast } from './Toast.js';

import type {
  FormError,
  FormModel,
  FormSchema,
  FormValidateResult,
  FormValidateTrigger,
} from './formModel.js';
export type FormRef = {
  validate: (prop?: string | readonly string[]) => Promise<FormValidateResult>;
  reset: (prop?: string | readonly string[]) => void;
};
export type FormLayout = {
  disabled?: boolean;
  border?: boolean;
  center?: boolean;
  size?: 'medium' | 'large';
  titleWidth?: number | string;
  layout?: 'horizontal' | 'vertical';
  valueAlign?: 'left' | 'center' | 'right';
  asteriskPosition?: 'start' | 'end';
  hideAsterisk?: boolean;
  ellipsis?: boolean;
};
export type FormProps = FormLayout & {
  model: FormModel;
  schema?: FormSchema;
  validateTrigger?: FormValidateTrigger | readonly FormValidateTrigger[];
  resetOnChange?: boolean;
  errorType?: 'message' | 'toast' | 'none' | readonly ('message' | 'toast')[];
  onValidate?: (result: FormValidateResult) => void;
  onValidateError?: (error: unknown) => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};
export type Field = { trigger?: FormProps['validateTrigger']; token: object };
export type Context = {
  props: FormProps;
  errors: FormError[];
  register: (path: string, field: Field) => () => void;
  blur: (path: string) => void;
};

export const Form = forwardRef<FormRef, FormProps>(function Form(props, ref) {
  return (
    <FormRoot
      {...props}
      ref={ref}
      render={({
        props,
        showMessages,
        errors,
        register,
        blur,
        className,
        style,
        children,
        showToast,
        toast,
      }) => (
        <FormFrame className={`ui-form ${className}`} style={style}>
          {children}
          {showToast && toast.props.show ? <Toast {...toast.props} /> : null}
        </FormFrame>
      )}
    />
  );
});
export type FormItemProps = FormLayout & {
  prop?: string;
  title?: ReactNode;
  value?: string | number;
  placeholder?: string;
  prefixIcon?: string;
  iconSize?: number;
  icon?: ReactNode;
  label?: string;
  required?: boolean;
  validateTrigger?: FormProps['validateTrigger'];
  clickable?: boolean;
  isLink?: boolean;
  onTap?: () => void;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};
export function FormItem(props: FormItemProps) {
  return (
    <FormItemRoot
      {...props}
      render={({
        disabled,
        error,
        path,
        formRef,
        className,
        style,
        title,
        label,
        value,
        placeholder,
        icon,
        prefixIcon,
        iconSize,
        settings,
        required,
        form,
        width,
        clickable,
        isLink,
        onTap,
        children,
      }) => {
        const separateError = Boolean(error) && settings.center === true && settings.layout !== 'vertical';
        const titleWidth = typeof width === 'number' ? `${width}px` : width;
        return (
        <FormItemFrame
          className={`ui-form-item ${disabled ? 'ui-form-item-disabled' : ''} ${separateError ? 'ui-form-item-has-separated-error' : ''} ${className}`}
          style={style}
        >
          <Cell
            title={title}
            description={label}
            value={value === undefined ? undefined : String(value)}
            placeholder={placeholder}
            icon={icon ?? (prefixIcon ? <Icon name={prefixIcon} size={iconSize} /> : undefined)}
            required={
              !settings.hideAsterisk &&
              (required ??
                (path !== undefined ? form?.props.schema?.isRequired?.(path) : false) ??
                false)
            }
            markerSide={settings.asteriskPosition === 'end' ? 'after' : 'before'}
            titleWidth={titleWidth}
            border={settings.border ?? false}
            center={settings.center}
            size={settings.size}
            vertical={settings.layout === 'vertical'}
            valueAlign={settings.valueAlign ?? 'left'}
            ellipsis={settings.ellipsis}
            clickable={!disabled && clickable}
            arrow={isLink}
            onTap={() => {
              'background only';
              if (!disabled) onTap?.();
            }}
          >
            <FormItemContent className="ui-form-item-content">
              {children ?? (
                <FormItemPlaceholder
                  className={
                    (value === undefined || value === '') && placeholder
                      ? 'ui-form-item-placeholder'
                      : 'ui-form-item-value'
                  }
                >
                  {value === undefined || value === '' ? (placeholder ?? '') : value}
                </FormItemPlaceholder>
              )}
              {error && !separateError ? <FormItemError className="ui-form-item-error">{error}</FormItemError> : null}
            </FormItemContent>
          </Cell>
          {separateError ? <FormItemContent className={`ui-form-item-content ui-form-item-error-row${settings.size === 'large' ? ' ui-form-item-error-row-large' : ''}`}>
            <FormItemError className="ui-form-item-error" style={{ marginLeft: titleWidth }}>{error}</FormItemError>
          </FormItemContent> : null}
        </FormItemFrame>
        );
      }}
    />
  );
}
