import { designColors } from '../designTokens.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { useThemeColor } from '../themeColor.js';

import { PartStateProvider, controllerPartState } from './state.js';
export const palette = {
  primary: [designColors.light['--cso-ui-brand'], designColors.dark['--cso-ui-brand']],
  success: [designColors.light['--cso-ui-confirm'], designColors.dark['--cso-ui-confirm']],
  danger: [designColors.light['--cso-ui-warning'], designColors.dark['--cso-ui-warning']],
  warning: [designColors.light['--cso-ui-warning'], designColors.dark['--cso-ui-warning']],
  alert: [designColors.light['--cso-ui-alert'], designColors.dark['--cso-ui-alert']],
};
import type { NotifyProps } from '../Notify.js';
function useNotifyController({
  visible = false,
  onChange,
  requestKey = 0,
  options,
  children,
  prefix,
  renderClose,
  ...defaults
}: NotifyProps) {
  const { t: localeText } = useLocale();
  const {
    type = 'danger',
    message = '',
    duration = 3000,
    position = 'top',
    color,
    background,
    zIndex = 99,
    safeHeight = 0,
    safeAreaBottom = 0,
    rootPortal = false,
    closable = false,
    variant = 'filled',
    className = '',
    style,
    onClick,
    onOpened,
    onClosed,
  } = { ...defaults, ...options };
  const [bodyHeight, setBodyHeight] = useState(0),
    [retained, setRetained] = useState(visible);
  useEffect(() => {
    if (visible) {
      setRetained(true);
      setBodyHeight(0);
    }
  }, [visible, requestKey]);
  const callbacks = useRef({ onChange, onClick, onOpened, onClosed }),
    closing = useRef(false);
  callbacks.current = { onChange, onClick, onOpened, onClosed };
  const close = () => {
    'background only';
    if (!visible || closing.current) return;
    closing.current = true;
    callbacks.current.onChange?.(false);
  };
  useEffect(() => {
    closing.current = false;
    if (!visible || !Number.isFinite(duration) || duration <= 0) return;
    const timer = setTimeout(close, duration);
    return () => clearTimeout(timer);
  }, [visible, requestKey, duration]);
  const statusColor = useThemeColor(undefined, `--cso-ui-${type === 'success' ? 'success-text' : type}`);
  const readableForeground = useThemeColor(undefined, `--cso-ui-${type}-text`);
  const floatingForeground = useThemeColor(undefined, '--cso-ui-font-primary');
  const foreground = color ?? (variant === 'floating' ? floatingForeground : readableForeground);
  const floating = variant === 'floating';
  if (!visible && !retained) return null;
  return {
    position,
    floating,
    zIndex,
    visible,
    bodyHeight,
    safeHeight,
    safeAreaBottom,
    type,
    className,
    color,
    background,
    style,
    callbacks,
    setRetained,
    closing,
    children,
    message,
    setBodyHeight,
    prefix,
    statusColor,
    closable,
    close,
    localeText,
    renderClose,
    foreground,
    rootPortal,
  } as const;
}
export type NotifyRootState = NonNullable<ReturnType<typeof useNotifyController>>;
export type NotifyRootProps = NotifyProps & { render: (state: NotifyRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function NotifyRoot({ render, ...props }: NotifyRootProps) {
  const state = useNotifyController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const NotifyAnchor = createViewPart('NotifyAnchor');
export const NotifyBody = createViewPart('NotifyBody');
export const NotifyMeasure = createViewPart('NotifyMeasure');
export const NotifyPrefix = createViewPart('NotifyPrefix');
export const NotifyContent = createViewPart('NotifyContent');
export const NotifyMessage = createTextPart('NotifyMessage');
export const NotifyClose = createViewPart('NotifyClose');
