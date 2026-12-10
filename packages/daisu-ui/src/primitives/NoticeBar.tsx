import { designColors } from '../designTokens.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { useThemeColor } from '../themeColor.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const colors = {
  warning: [designColors.light['--cso-ui-warning'], designColors.dark['--cso-ui-warning']],
  alert: [designColors.light['--cso-ui-alert'], designColors.dark['--cso-ui-alert']],
  danger: [designColors.light['--cso-ui-warning'], designColors.dark['--cso-ui-warning']],
  info: [designColors.light['--cso-ui-font-emphasize'], designColors.dark['--cso-ui-font-emphasize']],
};
import type { NoticeBarProps, NoticeBarRef } from '../NoticeBar.js';
function useNoticeBarController(
  {
    text = '',
    type = 'alert',
    scrollable = true,
    delay = 1,
    speed = 50,
    closable = false,
    wrapable = false,
    direction = 'horizontal',
    prefix,
    suffix,
    color,
    backgroundColor,
    children,
    onClose,
    onNext,
    onClick,
    className = '',
    style,
  }: NoticeBarProps,
  ref: Ref<NoticeBarRef>,
) {
  const { t: localeText } = useLocale();
  const [closed, setClosed] = useState(false),
    [revision, setRevision] = useState(0),
    closedRef = useRef(false);
  const foreground = useThemeColor(color, `--cso-ui-${type}-text`);
  useImperativeHandle(
    ref,
    () => ({
      reset() {
        'background only';
        setRevision((value) => value + 1);
      },
    }),
    [],
  );
  const close = () => {
    'background only';
    if (closedRef.current) return;
    closedRef.current = true;
    setClosed(true);
    onClose?.();
  };
  const items = Array.isArray(text) ? [...text] : [text as string];
  const durationSpeed = Number.isFinite(speed) && speed > 0 ? speed : 50,
    wait = Number.isFinite(delay) ? Math.max(0, delay) : 1;
  const multiLine = direction === 'horizontal' && !scrollable && wrapable;
  if (closed) return null;
  return {
    type,
    multiLine,
    className,
    foreground,
    backgroundColor,
    style,
    prefix,
    items,
    scrollable,
    direction,
    durationSpeed,
    wait,
    revision,
    onNext,
    onClick,
    children,
    suffix,
    closable,
    close,
    localeText,
  } as const;
}
export type NoticeBarRootState = NonNullable<ReturnType<typeof useNoticeBarController>>;
export type NoticeBarRootProps = NoticeBarProps & {
  render: (state: NoticeBarRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const NoticeBarRoot = forwardRef<NoticeBarRef, NoticeBarRootProps>(function NoticeBarRoot(
  { render, ...props },
  ref,
) {
  const state = useNoticeBarController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const NoticeBarFrame = createViewPart('NoticeBarFrame');
export const NoticeBarPrefix = createViewPart('NoticeBarPrefix');
export const NoticeBarSuffix = createViewPart('NoticeBarSuffix');
export const NoticeBarLabel = createTextPart('NoticeBarLabel');
export const NoticeBarViewport = createViewPart('NoticeBarViewport');
export const NoticeBarContent = createViewPart('NoticeBarContent');
