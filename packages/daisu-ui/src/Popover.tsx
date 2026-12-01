import {
  PopoverMenu,
  PopoverMenuItemPart,
  PopoverMenuLine,
  PopoverMenuIcon,
  PopoverMenuText,
  PopoverText,
} from './primitives/Popover.js';
import { PopoverRoot } from './primitives/Popover.js';
import type { PopoverRootState } from './primitives/Popover.js';

import { forwardRef } from '@lynx-js/react';
import { BubbleSurface } from './AnchoredBubble.js';
import type { AnchoredBubbleProps, BubbleRef } from './AnchoredBubble.js';
import { Icon } from './Icon.js';

export type PopoverRef = BubbleRef;
export type PopoverMenuItem = { content: string; iconClass?: string; [key: string]: unknown };
export type PopoverProps = Omit<AnchoredBubbleProps, 'kind'> & {
  content?: string | readonly PopoverMenuItem[];
  mode?: 'normal' | 'menu';
  onMenuClick?: (event: { item: PopoverMenuItem; index: number }) => void;
};

export const Popover = forwardRef<PopoverRef, PopoverProps>(function Popover(props, ref) {
  return <PopoverRoot {...props} ref={ref} render={(state) => <PopoverVisual {...state} />} />;
});
function PopoverVisual(state: PopoverRootState) {
  const { contentNode, mode, items, content, choose } = state;
  const body =
    contentNode ??
    (mode === 'menu' ? (
      <PopoverMenu className="ui-popover-menu">
        {items.map((item, index) => (
          <PopoverMenuItemPart
            key={index}
            className="ui-popover-menu-item"
            accessibility-element
            accessibility-traits="button"
            accessibility-label={item.content}
            catchtap={() => {
              'background only';
              choose(item, index);
            }}
          >
            {index ? <PopoverMenuLine className="ui-popover-menu-line" /> : null}
            {item.iconClass ? (
              <PopoverMenuIcon className="ui-popover-menu-icon">
                <Icon name={item.iconClass} size={14} />
              </PopoverMenuIcon>
            ) : null}
            <PopoverMenuText className="ui-popover-menu-text">{item.content}</PopoverMenuText>
          </PopoverMenuItemPart>
        ))}
      </PopoverMenu>
    ) : (
      <PopoverText className="ui-bubble-text">
        {typeof content === 'string' ? content : ''}
      </PopoverText>
    ));
  return <BubbleSurface state={state} contentNode={body} />;
}
