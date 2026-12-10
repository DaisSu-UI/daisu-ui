import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { createSidebarGuard } from '../sidebarModel.js';

import type { SidebarProps, SidebarItem } from '../Sidebar.js';
function useSidebarController({
  items,
  value,
  defaultValue = 0,
  beforeChange,
  onChange,
  className = '',
  style,
  enableHapticFeedback = false,
  hapticFeedbackType,
}: SidebarProps) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });

  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const activeIndex = items.findIndex((item) => item.value === selected);
  const guard = useRef(createSidebarGuard());
  const identity = JSON.stringify(items.map((item) => [item.value, item.label, !!item.disabled]));
  useEffect(() => {
    guard.current.cancel();
  }, [selected, identity, value]);
  useEffect(() => () => guard.current.cancel(), []);
  const change = (item: SidebarItem) => {
    'background only';
    if (item.disabled) return;
    if (item.value === selected) {
      guard.current.cancel();
      return;
    }
    void guard.current.request(item.value, beforeChange, () => {
      'background only';
      if (value === undefined) setInner(item.value);
      onChange?.({ value: item.value, label: item.label });
      void feedback();
    });
  };

  const handleSidebarItemPartTap =
    (item: SidebarItem): NonNullable<Parameters<typeof SidebarItemPart>[0]['bindtap']> =>
    () => {
      'background only';
      change(item);
    };
  return { className, style, items, activeIndex, localeText, handleSidebarItemPartTap } as const;
}
export type SidebarRootState = NonNullable<ReturnType<typeof useSidebarController>>;
export type SidebarRootProps = SidebarProps & { render: (state: SidebarRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function SidebarRoot({ render, ...props }: SidebarRootProps) {
  const state = useSidebarController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const SidebarFrame = createViewPart('SidebarFrame');
export const SidebarItemPart = createViewPart('SidebarItemPart');
export const SidebarIndicator = createViewPart('SidebarIndicator');
export const SidebarIcon = createViewPart('SidebarIcon');
export const SidebarLabel = createTextPart('SidebarLabel');
