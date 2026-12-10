import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { createTabbarGuard } from '../tabbarModel.js';
import type { TabbarValue } from '../tabbarModel.js';

import { PartStateProvider, controllerPartState } from './state.js';

import type { TabbarProps } from '../Tabbar.js';
import { useConfigProvider } from '../configContext.js';
import { scaledLineLength } from '../environmentModel.js';
import { controlGeometry } from '../designTokens.js';
function useTabbarController({
  items,
  value,
  defaultValue = 0,
  onChange,
  beforeChange,
  fixed = false,
  placeholder = false,
  bordered = false,
  safeAreaInsetBottom = false,
  bottomSafeAreaHeight = 0,
  shape = 'default',
  activeColor,
  inactiveColor,
  zIndex = 10,
  className = '',
  enableHapticFeedback = false,
  hapticFeedbackType,
}: TabbarProps) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });
  const { environment } = useConfigProvider();
  const contentHeight = Number.parseFloat(scaledLineLength(shape === 'round' ? controlGeometry.floatingTabbarHeight : controlGeometry.tabbarHeight, environment)!);
  const narrow = !environment.viewportWidth || environment.viewportWidth < 600;
  const floatingWidth = items.length <= 2
    ? narrow ? controlGeometry.tabbarTwoNarrow : controlGeometry.tabbarTwoWide
    : items.length === 3
      ? narrow ? controlGeometry.tabbarThreeNarrow : controlGeometry.tabbarThreeWide
      : items.length === 4 ? controlGeometry.tabbarFourMax : controlGeometry.tabbarManyMax;
  const [inner, setInner] = useState(defaultValue);
  const selected = value ?? inner;
  const guard = useRef(createTabbarGuard());
  const names = JSON.stringify(items.map((item, index) => item.name ?? index));
  useEffect(() => {
    guard.current.cancel();
  }, [selected, names]);
  useEffect(() => () => guard.current.cancel(), []);
  const change = (next: TabbarValue) => {
    'background only';
    if (next === selected) {
      guard.current.cancel();
      return;
    }
    void guard.current.request(next, beforeChange, () => {
      'background only';
      if (value === undefined) setInner(next);
      onChange?.({ value: next });
      void feedback();
    });
  };
  const safe =
    safeAreaInsetBottom && Number.isFinite(bottomSafeAreaHeight)
      ? Math.max(0, bottomSafeAreaHeight)
      : 0;
  return {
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
  } as const;
}
export type TabbarRootState = NonNullable<ReturnType<typeof useTabbarController>>;
export type TabbarRootProps = TabbarProps & { render: (state: TabbarRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function TabbarRoot({ render, ...props }: TabbarRootProps) {
  const state = useTabbarController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const TabbarFrame = createViewPart('TabbarFrame');
export const TabbarItemPart = createViewPart('TabbarItemPart');
export const TabbarItemBody = createViewPart('TabbarItemBody');
export const TabbarItemTitle = createTextPart('TabbarItemTitle');
export const TabbarPlaceholder = createViewPart('TabbarPlaceholder');
