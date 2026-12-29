import { RadioGroupFrame } from "./primitives/Radio.jsx";
import { RadioGroupRoot } from "./primitives/Radio.jsx";
import { RadioRoot } from "./primitives/Radio.jsx";
import { Choice } from "./choice.jsx";
export function RadioGroup(props) {
    return (<RadioGroupRoot {...props} render={({ props, field, current, select, direction, className, style, children }) => (<RadioGroupFrame className={`ui-choice-group ui-choice-group-${direction} ${props.type === 'button' ? 'ui-choice-group-buttons' : ''} ${className}`} style={style}>
          {children}
        </RadioGroupFrame>)}/>);
}
export function Radio(props) {
    return (<RadioRoot {...props} render={({ merged, disabled, readonly, checked, tap }) => (<Choice {...merged} disabled={disabled} readonly={readonly} checked={checked} onTap={tap}/>)}/>);
}
