import { createViewPart, createTextPart } from './parts.js';
import { useEffect, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { PartStateProvider, controllerPartState } from './state.js';

import type { ToastProps } from '../Toast.js';
function useToastController({
  show = false,
  onChange,
  options,
  requestKey = 0,
  rootPortal = false,
  className = '',
  style,
  ...defaults
}: ToastProps) {
  const settings = { ...defaults, ...options };
  const {
    msg = '',
    duration = 2000,
    direction = 'horizontal',
    iconName,
    iconClass,
    iconNode,
    iconSize = 24,
    loadingType = 'circular',
    effect,
    glass,
    loadingColor = effect === 'glass' ? 'var(--cso-ui-text)' : '#ffffff',
    loadingSize = 24,
    iconColor = effect === 'glass' ? 'var(--cso-ui-text)' : '#ffffff',
    position = 'bottom',
    zIndex = 100,
    cover = false,
    opened,
    closed,
  } = settings;
  const callbacks = useRef({ onChange, opened, closed });
  callbacks.current = { onChange, opened, closed };
  useEffect(() => {
    if (!show || !Number.isFinite(duration) || duration <= 0) return;
    const timer = setTimeout(() => callbacks.current.onChange?.(false), duration);
    return () => clearTimeout(timer);
  }, [show, requestKey, duration]);
  return {
    effect,
    glass,
    iconNode,
    iconClass,
    iconSize,
    iconColor,
    iconName,
    loadingSize,
    loadingType,
    loadingColor,
    cover,
    show,
    zIndex,
    position,
    direction,
    className,
    style,
    callbacks,
    msg,
    rootPortal,
  } as const;
}
export type ToastRootState = NonNullable<ReturnType<typeof useToastController>>;
export type ToastRootProps = ToastProps & { render: (state: ToastRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function ToastRoot({ render, ...props }: ToastRootProps) {
  const state = useToastController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const ToastPositionPart = createViewPart('ToastPositionPart');
export const ToastIcon = createViewPart('ToastIcon');
export const ToastMsg = createTextPart('ToastMsg');
