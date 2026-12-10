import type { HapticFeedbackProps } from './haptics.js';
import {
  TabbarFrame,
  TabbarItemPart,
  TabbarItemBody,
  TabbarItemTitle,
  TabbarPlaceholder,
} from './primitives/Tabbar.js';
import { TabbarRoot } from './primitives/Tabbar.js';
import type { TabbarRootState } from './primitives/Tabbar.js';

import type { ReactNode } from '@lynx-js/react';
import { Icon } from './Icon.js';
import { Badge } from './Badge.js';
import type { BadgeProps } from './Badge.js';
import { tabbarBadge } from './tabbarModel.js';
import type { TabbarBeforeChange, TabbarValue } from './tabbarModel.js';

export type TabbarItem = {
  name?: TabbarValue;
  title?: string;
  icon?: string;
  value?: string | number;
  isDot?: boolean;
  max?: number;
  badgeProps?: Omit<BadgeProps, 'children'>;
  renderIcon?: (state: { active: boolean }) => ReactNode;
  children?: ReactNode;
  className?: string;
};
import type { GlassEffectProps } from './buttonEffect.js';
import { GlassBackdrop } from './GlassSurface.js';

export type TabbarProps = HapticFeedbackProps & GlassEffectProps & {
  items: readonly TabbarItem[];
  value?: TabbarValue;
  defaultValue?: TabbarValue;
  onChange?: (event: { value: TabbarValue }) => void;
  beforeChange?: TabbarBeforeChange;
  fixed?: boolean;
  placeholder?: boolean;
  bordered?: boolean;
  safeAreaInsetBottom?: boolean;
  bottomSafeAreaHeight?: number;
  shape?: 'default' | 'round';
  activeColor?: string;
  inactiveColor?: string;
  zIndex?: number;
  className?: string;
};

export function Tabbar(props: TabbarProps) {
  return <TabbarRoot {...props} render={(state) => <TabbarVisual {...state} effect={props.effect} glass={props.glass} />} />;
}
function TabbarVisual({
  shape,
  contentHeight,
  floatingWidth,
  bordered,
  fixed,
  className,
  safe,
  zIndex,
  items,
  selected,
  activeColor,
  inactiveColor,
  localeText,
  change,
  placeholder,
  effect,
  glass,
}: TabbarRootState & GlassEffectProps) {
  const bar = (
    <TabbarFrame
      className={`ui-tabbar ${effect === 'glass' ? 'ui-tabbar-glass' : ''} ${shape === 'round' ? 'ui-tabbar-round' : bordered ? 'ui-tabbar-bordered' : ''} ${fixed ? 'ui-tabbar-fixed' : ''} ${className}`}
      style={{
        height: `${contentHeight + (fixed && shape === 'default' ? safe : 0)}px`,
        paddingBottom: `${fixed && shape === 'default' ? safe : 0}px`,
        position: fixed ? 'fixed' : 'relative',
        top: 'auto',
        width: shape === 'round' ? `${floatingWidth}px` : '100%',
        left: fixed ? shape === 'round' ? '50%' : '0px' : 'auto',
        right: fixed && shape !== 'round' ? '0px' : 'auto',
        transform: fixed && shape === 'round' ? 'translateX(-50%)' : 'none',
        bottom: fixed ? `${shape === 'round' ? safe : 0}px` : 'auto',
        zIndex: fixed ? zIndex : 0,
      }}
    >
      {effect === 'glass' ? <GlassBackdrop glass={glass} /> : null}
      {items.map((item, index) => {
        const name = item.name ?? index;
        const active = name === selected;
        const color = active ? activeColor : inactiveColor;
        const badge = tabbarBadge(item.value, item.badgeProps?.max ?? item.max);
        return (
          <TabbarItemPart
            key={`${typeof name}:${name}`}
            className={`ui-tabbar-item ${active ? 'ui-tabbar-item-active' : ''} ${item.className ?? ''}`}
            style={{ height: `${contentHeight}px` }}
            accessibility-element
            accessibility-traits="button"
            accessibility-label={`${item.title ?? localeText('tabbar.label')}${active ? localeText('common.selected') : ''}`}
            bindtap={() => {
              'background only';
              change(name);
            }}
          >
            {item.children ?? (
              <TabbarItemBody className="ui-tabbar-item-body">
                <Badge
                  value={badge}
                  max={item.max ?? 99}
                  isDot={item.isDot}
                  showZero
                  {...item.badgeProps}
                  className={`ui-tabbar-item-icon ${item.badgeProps?.className ?? ''}`}
                >
                  {item.renderIcon ? (
                    item.renderIcon({ active })
                  ) : item.icon ? (
                    color ? (
                      <Icon name={item.icon} size={24} color={color} />
                    ) : active ? (
                      <>
                        <Icon
                          className="ui-tabbar-icon-light"
                          name={item.icon}
                          size={24}
                          color="var(--cso-ui-primary)"
                        />
                        <Icon
                          className="ui-tabbar-icon-dark"
                          name={item.icon}
                          size={24}
                          color="var(--cso-ui-primary)"
                        />
                      </>
                    ) : (
                      <Icon name={item.icon} size={24} />
                    )
                  ) : null}
                </Badge>
                {item.title ? (
                  <TabbarItemTitle
                    className="ui-tabbar-item-title"
                    style={color ? { color } : undefined}
                  >
                    {item.title}
                  </TabbarItemTitle>
                ) : null}
              </TabbarItemBody>
            )}
          </TabbarItemPart>
        );
      })}
    </TabbarFrame>
  );
  return (
    <>
      {fixed && placeholder ? (
        <TabbarPlaceholder className="ui-tabbar-placeholder" style={{ height: `${contentHeight + safe}px` }} />
      ) : null}
      {bar}
    </>
  );
}
