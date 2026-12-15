import {
  CollapseItemFrame,
  CollapseHeader,
  CollapseIcon,
  CollapseIconView,
  CollapseTitle,
  CollapseChevron,
  CollapseRegion,
  CollapseBody,
  CollapseFrame,
  CollapseViewMoreFrame,
  CollapseViewMoreText,
  CollapseViewMoreAction,
} from './primitives/Collapse.js';
import { CollapseRoot, CollapseItemRoot, CollapseViewMoreRoot } from './primitives/Collapse.js';

export type CollapseItemProps = CollapseItemData & {
  expanded: boolean;
  last?: boolean;
  onToggle: () => void;
};
export type CollapseViewMoreProps = {
  text: string;
  value?: boolean;
  defaultValue?: boolean;
  lineCount?: number;
  onChange?: (value: boolean) => void;
};

import type { ReactNode } from '@lynx-js/react';

import { Icon } from './Icon.js';
import { resolveMotionDuration, useConfigProvider } from './configContext.js';

export type CollapseItemData = {
  /** 展开与收起动画时长，单位为毫秒。 */
  duration?: number;
  name: string;
  title: string;
  content: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  beforeExpand?: (name: string) => boolean | Promise<boolean>;
};

export type CollapseProps = {
  /** 展开与收起动画时长，单位为毫秒。 */
  duration?: number;
  items: CollapseItemData[];
  value?: string[];
  defaultValue?: string[];
  accordion?: boolean;
  className?: string;
  onChange?: (value: string[]) => void;
};

export function CollapseItem(props: CollapseItemProps) {
  const { motion } = useConfigProvider();
  const duration = props.duration ?? resolveMotionDuration(motion, 'collapse');
  const transitionDuration = `${motion.enabled && !motion.reducedMotion && Number.isFinite(duration) ? Math.max(0, duration) : 0}ms`;
  return (
    <CollapseItemRoot
      {...props}
      render={({
        expanded,
        disabled,
        last,
        toggle,
        icon,
        title,
        contentHeight,
        measureContent,
        content,
      }) => (
        <CollapseItemFrame
          className={`ui-collapse-item ${expanded ? 'ui-collapse-item-expanded' : ''} ${disabled ? 'ui-collapse-item-disabled' : ''} ${last ? 'ui-collapse-item-last' : ''}`}
          style={{ '--ui-collapse-duration': transitionDuration }}
        >
          <CollapseHeader className="ui-collapse-header" bindtap={toggle}>
            {icon ? (
              typeof icon === 'string' ? (
                <CollapseIcon className="ui-collapse-icon">{icon}</CollapseIcon>
              ) : (
                <CollapseIconView className="ui-collapse-icon">{icon}</CollapseIconView>
              )
            ) : null}
            <CollapseTitle className="ui-collapse-title">{title}</CollapseTitle>
            <CollapseChevron className="ui-collapse-chevron">
              <Icon name="down" size={24} color="var(--cso-ui-text-muted)" />
            </CollapseChevron>
          </CollapseHeader>
          <CollapseRegion
            className="ui-collapse-region"
            style={{
              height: expanded
                ? contentHeight === undefined
                  ? 'auto'
                  : `${contentHeight}px`
                : '0px',
            }}
            user-interaction-enabled={expanded}
          >
            <CollapseBody className="ui-collapse-body" bindlayoutchange={measureContent}>
              {content}
            </CollapseBody>
          </CollapseRegion>
        </CollapseItemFrame>
      )}
    />
  );
}

/** Controlled or uncontrolled multi-panel collapse with optional accordion mode. */
export function Collapse(props: CollapseProps) {
  return (
    <CollapseRoot
      {...props}
      render={({ className, items, expanded, toggle }) => (
        <CollapseFrame className={`ui-collapse ${className}`}>
          {items.map((item, index) => (
            <CollapseItem
              key={item.name}
              {...item}
              duration={item.duration ?? props.duration}
              last={index === items.length - 1}
              expanded={expanded.includes(item.name)}
              onToggle={() => {
                'background only';
                void toggle(item);
              }}
            />
          ))}
        </CollapseFrame>
      )}
    />
  );
}

export function CollapseViewMore(props: CollapseViewMoreProps) {
  return (
    <CollapseViewMoreRoot
      {...props}
      render={({ expanded, lineCount, text, toggle, localeText }) => (
        <CollapseViewMoreFrame className="ui-collapse-view-more">
          <CollapseViewMoreText
            className="ui-collapse-view-more-text"
            text-maxline={expanded ? undefined : String(lineCount)}
            text-overflow={expanded ? undefined : 'ellipsis'}
          >
            {text}
          </CollapseViewMoreText>
          <CollapseViewMoreAction className="ui-collapse-view-more-action" bindtap={toggle}>
            <text>
              {expanded ? localeText('collapse.collapse') : localeText('collapse.more')}{' '}
              {expanded ? '⌃' : '⌄'}
            </text>
          </CollapseViewMoreAction>
        </CollapseViewMoreFrame>
      )}
    />
  );
}
