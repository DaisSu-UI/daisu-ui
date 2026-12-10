import type { HapticFeedbackProps } from './haptics.js';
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
import { Loading } from './Loading.js';
import type { GlassEffectProps } from './buttonEffect.js';

export type PopoverRef = BubbleRef;
export type PopoverMenuItem = {
  content: string;
  iconClass?: string;
  /** 禁用当前菜单项；点击不关闭菜单，也不触发 onMenuClick。默认 false。 */
  disabled?: boolean;
  /** 显示加载图标并保留文案；加载期间不可选择。默认 false。 */
  loading?: boolean;
  [key: string]: unknown;
};
export type PopoverProps = HapticFeedbackProps & Omit<AnchoredBubbleProps, 'kind'> & GlassEffectProps & {
  content?: string | readonly PopoverMenuItem[];
  mode?: 'normal' | 'menu';
  onMenuClick?: (event: { item: PopoverMenuItem; index: number }) => void;
};

export const Popover = forwardRef<PopoverRef, PopoverProps>(function Popover(props, ref) {
  return <PopoverRoot {...props} ref={ref} render={(state) => <PopoverVisual {...state} effect={props.effect} glass={props.glass} />} />;
});
function PopoverVisual(state: PopoverRootState & GlassEffectProps) {
  const { contentNode, mode, items, content, choose, disabled, localeText } = state;
  const body =
    contentNode ??
    (mode === 'menu' ? (
      <PopoverMenu className="ui-popover-menu">
        {items.map((item, index) => (
          <PopoverMenuItemPart
            key={index}
            className="ui-popover-menu-item"
            state={{ disabled: disabled || item.disabled, loading: item.loading }}
            accessibility-element
            accessibility-traits="button"
            accessibility-label={[
              item.content,
              disabled || item.disabled ? localeText('common.disabled') : '',
              item.loading ? localeText('common.loading') : '',
            ].filter(Boolean).join(' ')}
            catchtap={() => {
              'background only';
              choose(item, index);
            }}
          >
            {index ? <PopoverMenuLine className="ui-popover-menu-line" /> : null}
            {item.loading ? (
              <PopoverMenuIcon className="ui-popover-menu-icon">
                <Loading size={14} color="var(--cso-ui-primary)" />
              </PopoverMenuIcon>
            ) : item.iconClass ? (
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
  return <BubbleSurface state={state} contentNode={body} glass={state.effect === 'glass'} glassOptions={state.glass} />;
}
