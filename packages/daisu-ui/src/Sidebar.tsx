import type { HapticFeedbackProps } from './haptics.js';
import {
  SidebarFrame,
  SidebarItemPart,
  SidebarIndicator,
  SidebarIcon,
  SidebarLabel,
} from './primitives/Sidebar.js';
import { SidebarRoot } from './primitives/Sidebar.js';

import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { Icon } from './Icon.js';
import { Badge } from './Badge.js';
import type { BadgeProps } from './Badge.js';
import { sidebarBadge } from './sidebarModel.js';
import type { SidebarBeforeChange, SidebarValue } from './sidebarModel.js';

export type SidebarBadgeProps = Omit<BadgeProps, 'children'>;
export type SidebarItem = {
  value: SidebarValue;
  label: string;
  disabled?: boolean;
  icon?: string;
  renderIcon?: (state: { active: boolean; disabled: boolean }) => ReactNode;
  badge?: string | number;
  isDot?: boolean;
  max?: number;
  badgeProps?: SidebarBadgeProps;
  className?: string;
  style?: CSSProperties;
};
export type SidebarProps = HapticFeedbackProps & {
  items: readonly SidebarItem[];
  value?: SidebarValue;
  defaultValue?: SidebarValue;
  beforeChange?: SidebarBeforeChange;
  onChange?: (event: { value: SidebarValue; label: string }) => void;
  className?: string;
  style?: CSSProperties;
};

export function Sidebar(props: SidebarProps) {
  return (
    <SidebarRoot
      {...props}
      render={({ className, style, items, activeIndex, localeText, handleSidebarItemPartTap }) => (
        <SidebarFrame className={`ui-sidebar ${className}`} style={style}>
          {items.map((item, index) => {
            const active = index === activeIndex;
            const disabled = !!item.disabled;
            const badge = sidebarBadge(item.badge, item.badgeProps?.max ?? item.max);
            return (
              <SidebarItemPart
                key={`${typeof item.value}:${item.value}`}
                className={`ui-sidebar-item ${active ? 'ui-sidebar-active' : ''} ${disabled ? 'ui-sidebar-disabled' : ''} ${activeIndex >= 0 && index === activeIndex - 1 ? 'ui-sidebar-prefix' : ''} ${activeIndex >= 0 && index === activeIndex + 1 ? 'ui-sidebar-suffix' : ''} ${item.className ?? ''}`}
                style={item.style}
                accessibility-element
                accessibility-traits={disabled ? 'disabled' : 'button'}
                accessibility-label={`${item.label}${active ? localeText('common.selected') : ''}${disabled ? localeText('common.isDisabled') : ''}`}
                bindtap={handleSidebarItemPartTap(item)}
              >
                {active ? <SidebarIndicator className="ui-sidebar-indicator" /> : null}
                {item.renderIcon || item.icon ? (
                  <SidebarIcon className="ui-sidebar-icon">
                    {item.renderIcon ? (
                      item.renderIcon({ active, disabled })
                    ) : (
                      <>
                        <Icon
                          className="ui-sidebar-icon-light"
                          name={item.icon!}
                          size={18}
                          color={
                            disabled
                              ? 'var(--cso-ui-disabled-text)'
                              : active
                                ? 'var(--cso-ui-primary)'
                                : 'var(--cso-ui-text-regular)'
                          }
                        />
                        <Icon
                          className="ui-sidebar-icon-dark"
                          name={item.icon!}
                          size={18}
                          color={
                            disabled
                              ? 'var(--cso-ui-disabled-text)'
                              : active
                                ? 'var(--cso-ui-primary)'
                                : 'var(--cso-ui-text-regular)'
                          }
                        />
                      </>
                    )}
                  </SidebarIcon>
                ) : null}
                <Badge
                  value={badge}
                  max={item.max ?? 99}
                  isDot={item.isDot}
                  showZero
                  {...item.badgeProps}
                  className={`ui-sidebar-label-wrap ${item.badgeProps?.className ?? ''}`}
                >
                  <SidebarLabel className="ui-sidebar-label">{item.label}</SidebarLabel>
                </Badge>
              </SidebarItemPart>
            );
          })}
        </SidebarFrame>
      )}
    />
  );
}
