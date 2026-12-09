import {
  CardRoot,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardSeparator,
  CardFooter,
  SectionTitleRoot,
  SectionTitleEyebrow,
  SectionTitleHeading,
  SectionTitleDescription,
} from './primitives/structure.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import { usePressMotion } from './motion/usePressMotion.js';
import { useTouchEmulation } from '@lynx-js/react-use';
export type CardProps = {
  title?: ReactNode;
  description?: string;
  children?: ReactNode;
  footer?: ReactNode;
  variant?: 'business' | 'standard';
  type?: 'rectangle';
  /** Enable Button's shared press feedback across the entire card, including whitespace. */
  pressable?: boolean;
  customTitleClass?: string;
  customContentClass?: string;
  customFooterClass?: string;
  className?: string;
  style?: CSSProperties;
};
function content(value: ReactNode) {
  return typeof value === 'string' || typeof value === 'number' ? (
    <text className="ui-card-copy">{value}</text>
  ) : (
    value
  );
}
export function Card({
  title,
  description,
  children,
  footer,
  variant,
  type,
  pressable = false,
  customTitleClass = '',
  customContentClass = '',
  customFooterClass = '',
  className = '',
  style,
}: CardProps) {
  const motion = usePressMotion(pressable);
  const pressEvents = useTouchEmulation({
    onTouchStartMT: motion['main-thread:bindtouchstart'],
    onTouchEndMT: motion['main-thread:bindtouchend'],
    onTouchCancelMT: motion['main-thread:bindtouchcancel'],
    onTouchMoveMT: motion['main-thread:bindtouchmove'],
  });
  const standard = (variant ?? (type ? 'standard' : 'business')) === 'standard';
  const hasTitle = title !== undefined && title !== null && title !== false && title !== '';
  const hasFooter = footer !== undefined && footer !== null && footer !== false;
  return (
    <CardRoot
      {...(pressable ? pressEvents : {})}
      main-thread:ref={motion['main-thread:ref']}
      flatten={pressable ? false : undefined}
      className={`ui-card ${standard ? 'ui-card-standard' : 'ui-card-business'} ${standard && type === 'rectangle' ? 'ui-card-rectangle' : ''} ${pressable ? 'ui-card-pressable' : ''} ${className}`}
      style={style}
    >
      {hasTitle || description ? (
        <CardHeader className={`ui-card-header ${customTitleClass}`}>
          {hasTitle ? (
            typeof title === 'string' || typeof title === 'number' ? (
              <CardTitle
                className="ui-card-title"
                text-maxline={standard ? '2' : undefined}
                text-overflow="ellipsis"
              >
                {title}
              </CardTitle>
            ) : (
              title
            )
          ) : null}
          {description ? (
            <CardDescription className="ui-card-description">{description}</CardDescription>
          ) : null}
        </CardHeader>
      ) : null}
      {standard || (children !== undefined && children !== null && children !== false) ? (
        <CardContent className={`ui-card-body ${customContentClass}`}>
          {standard && type === 'rectangle' ? (
            <CardSeparator className="ui-card-content-line" />
          ) : null}
          {content(children)}
        </CardContent>
      ) : null}
      {hasFooter ? (
        <CardFooter className={`ui-card-footer ${customFooterClass}`}>
          {standard ? <CardSeparator className="ui-card-footer-line" /> : null}
          {content(footer)}
        </CardFooter>
      ) : null}
    </CardRoot>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  description,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
}) {
  return (
    <SectionTitleRoot className="ui-section-title">
      {eyebrow ? (
        <SectionTitleEyebrow className="ui-section-eyebrow">{eyebrow}</SectionTitleEyebrow>
      ) : null}
      <SectionTitleHeading className="ui-section-heading">{title}</SectionTitleHeading>
      {description ? (
        <SectionTitleDescription className="ui-section-description">
          {description}
        </SectionTitleDescription>
      ) : null}
    </SectionTitleRoot>
  );
}
