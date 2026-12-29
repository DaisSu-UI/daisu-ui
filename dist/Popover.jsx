import { PopoverMenu, PopoverMenuItemPart, PopoverMenuLine, PopoverMenuIcon, PopoverMenuText, PopoverText, } from "./primitives/Popover.jsx";
import { PopoverRoot } from "./primitives/Popover.jsx";
import { forwardRef } from '@lynx-js/react';
import { BubbleSurface } from "./AnchoredBubble.jsx";
import { Icon } from "./Icon.jsx";
import { Loading } from "./Loading.jsx";
export const Popover = forwardRef(function Popover(props, ref) {
    return <PopoverRoot {...props} ref={ref} render={(state) => <PopoverVisual {...state} effect={props.effect} glass={props.glass}/>}/>;
});
function PopoverVisual(state) {
    const { contentNode, mode, items, content, choose, disabled, localeText } = state;
    const body = contentNode ??
        (mode === 'menu' ? (<PopoverMenu className="ui-popover-menu">
        {items.map((item, index) => (<PopoverMenuItemPart key={index} className="ui-popover-menu-item" state={{ disabled: disabled || item.disabled, loading: item.loading }} accessibility-element accessibility-traits="button" accessibility-label={[
                    item.content,
                    disabled || item.disabled ? localeText('common.disabled') : '',
                    item.loading ? localeText('common.loading') : '',
                ].filter(Boolean).join(' ')} catchtap={() => {
                    'background only';
                    choose(item, index);
                }}>
            {index ? <PopoverMenuLine className="ui-popover-menu-line"/> : null}
            {item.loading ? (<PopoverMenuIcon className="ui-popover-menu-icon">
                <Loading size={14} color="var(--cso-ui-primary)"/>
              </PopoverMenuIcon>) : item.iconClass ? (<PopoverMenuIcon className="ui-popover-menu-icon">
                <Icon name={item.iconClass} size={14}/>
              </PopoverMenuIcon>) : null}
            <PopoverMenuText className="ui-popover-menu-text">{item.content}</PopoverMenuText>
          </PopoverMenuItemPart>))}
      </PopoverMenu>) : (<PopoverText className="ui-bubble-text">
        {typeof content === 'string' ? content : ''}
      </PopoverText>));
    return <BubbleSurface state={state} contentNode={body} glass={state.effect === 'glass'} glassOptions={state.glass}/>;
}
