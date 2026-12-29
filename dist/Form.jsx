import { FormFrame, FormItemFrame, FormItemContent, FormItemPlaceholder, FormItemError, } from "./primitives/Form.jsx";
import { FormRoot, FormItemRoot } from "./primitives/Form.jsx";
import { forwardRef } from '@lynx-js/react';
import { Cell } from "./Cell.jsx";
import { Icon } from "./Icon.jsx";
import { Toast } from "./Toast.jsx";
export const Form = forwardRef(function Form(props, ref) {
    return (<FormRoot {...props} ref={ref} render={({ props, showMessages, errors, register, blur, className, style, children, showToast, toast, }) => (<FormFrame className={`ui-form ${className}`} style={style}>
          {children}
          {showToast && toast.props.show ? <Toast {...toast.props}/> : null}
        </FormFrame>)}/>);
});
export function FormItem(props) {
    return (<FormItemRoot {...props} render={({ disabled, error, path, formRef, className, style, title, label, value, placeholder, icon, prefixIcon, iconSize, settings, required, form, width, clickable, isLink, onTap, children, }) => {
            const separateError = Boolean(error) && settings.center === true && settings.layout !== 'vertical';
            const titleWidth = typeof width === 'number' ? `${width}px` : width;
            return (<FormItemFrame className={`ui-form-item ${disabled ? 'ui-form-item-disabled' : ''} ${separateError ? 'ui-form-item-has-separated-error' : ''} ${className}`} style={style}>
          <Cell title={title} description={label} value={value === undefined ? undefined : String(value)} placeholder={placeholder} icon={icon ?? (prefixIcon ? <Icon name={prefixIcon} size={iconSize}/> : undefined)} required={!settings.hideAsterisk &&
                    (required ??
                        (path !== undefined ? form?.props.schema?.isRequired?.(path) : false) ??
                        false)} markerSide={settings.asteriskPosition === 'end' ? 'after' : 'before'} titleWidth={titleWidth} border={settings.border ?? false} center={settings.center} size={settings.size} vertical={settings.layout === 'vertical'} valueAlign={settings.valueAlign ?? 'left'} ellipsis={settings.ellipsis} clickable={!disabled && clickable} arrow={isLink} onTap={() => {
                    'background only';
                    if (!disabled)
                        onTap?.();
                }}>
            <FormItemContent className="ui-form-item-content">
              {children ?? (<FormItemPlaceholder className={(value === undefined || value === '') && placeholder
                        ? 'ui-form-item-placeholder'
                        : 'ui-form-item-value'}>
                  {value === undefined || value === '' ? (placeholder ?? '') : value}
                </FormItemPlaceholder>)}
              {error && !separateError ? <FormItemError className="ui-form-item-error">{error}</FormItemError> : null}
            </FormItemContent>
          </Cell>
          {separateError ? <FormItemContent className={`ui-form-item-content ui-form-item-error-row${settings.size === 'large' ? ' ui-form-item-error-row-large' : ''}`}>
            <FormItemError className="ui-form-item-error" style={{ marginLeft: titleWidth }}>{error}</FormItemError>
          </FormItemContent> : null}
        </FormItemFrame>);
        }}/>);
}
