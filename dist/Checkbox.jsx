import { CheckboxGroupFrame } from "./primitives/Checkbox.jsx";
import { CheckboxRoot, CheckboxGroupRoot } from "./primitives/Checkbox.jsx";
import { forwardRef } from '@lynx-js/react';
import { Choice } from "./choice.jsx";
export const CheckboxGroup = forwardRef(function CheckboxGroup(props, ref) {
    return (<CheckboxGroupRoot {...props} ref={ref} render={({ props, field, current, toggle, register, direction, className, style, children, }) => (<CheckboxGroupFrame className={`ui-choice-group ui-choice-group-${direction} ${props.type === 'button' ? 'ui-choice-group-buttons' : ''} ${className}`} style={style}>
            {children}
          </CheckboxGroupFrame>)}/>);
});
export const Checkbox = forwardRef(function Checkbox(props, ref) {
    return (<CheckboxRoot {...props} ref={ref} render={({ merged, checked, indeterminate, disabled, readonly, toggle }) => (<Choice {...merged} checked={checked} indeterminate={indeterminate} disabled={disabled} readonly={readonly} onTap={toggle}/>)}/>);
});
