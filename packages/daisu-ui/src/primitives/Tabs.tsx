import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import { createViewPart, createScrollPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactNode, Ref } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import { tabsIndex } from '../tabsModel.js';

import { PartStateProvider, controllerPartState } from './state.js';
import type { TabsProps, TabsRef } from '../Tabs.js';
function useTabsController(
  {
    items,
    value,
    defaultValue = 0,
    onChange,
    onClick,
    onDisabled,
    slidable = 'auto',
    slidableNum = 6,
    mapNum = 10,
    mapTitle = '',
    showScrollbar = false,
    sticky = false,
    offsetTop = 0,
    swipeable = false,
    animated = false,
    duration = 300,
    lineTheme = 'normal',
    lineWidth,
    lineHeight,
    color,
    inactiveColor,
    className = '',
    style,
    enableHapticFeedback = false,
    hapticFeedbackType,
  }: TabsProps,
  ref: Ref<TabsRef>,
) {
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });

  const [inner, setInner] = useState(defaultValue),
    [map, setMap] = useState(false);
  const [widths, setWidths] = useState<Record<number, number>>({}),
    [labels, setLabels] = useState<Record<number, number>>({});
  const [heights, setHeights] = useState<Record<number, number>>({}),
    [viewport, setViewport] = useState(0),
    [drag, setDrag] = useState(0);
  const selected = tabsIndex(items, value ?? inner);
  const visited = useRef(new Set<number>()); // Written in effects, never during render.
  const [loaded, setLoaded] = useState<readonly number[]>([]);
  const scroll = useRef<NodesRef | null>(null);
  const touch = useRef<{ x: number; y: number; axis?: 'x' | 'y' } | null>(null);
  const withMap = items.length >= mapNum;
  useEffect(() => {
    if (!withMap && map) setMap(false);
  }, [withMap, map]);
  // The map reserves header space, so labels need intrinsic widths even when
  // a custom map threshold is below the usual scrolling threshold.
  const scrolling = slidable === 'always' || items.length >= slidableNum || withMap;
  const headerWidth = Math.max(0, viewport - (withMap ? 44 : 0));
  const itemWidth = (i: number) => widths[i] ?? headerWidth / Math.max(items.length, 1);
  const left = items.slice(0, Math.max(0, selected)).reduce((sum, _, i) => sum + itemWidth(i), 0);
  const activeWidth = itemWidth(selected);
  const totalWidth = items.reduce((sum, _, i) => sum + itemWidth(i), 0);
  const scrollActive = () => {
    'background only';
    if (scrolling && selected >= 0)
      scroll.current
        ?.invoke({
          method: 'scrollTo',
          params: {
            index: 0,
            offset: Math.max(
              0,
              Math.min(totalWidth - headerWidth, left + activeWidth / 2 - headerWidth / 2),
            ),
            smooth: true,
          },
        })
        .exec();
  };
  useEffect(() => {
    if (selected >= 0 && !visited.current.has(selected)) {
      visited.current.add(selected);
      setLoaded([...visited.current]);
    }
  }, [selected]);
  useEffect(scrollActive, [selected, scrolling, headerWidth, left, activeWidth, totalWidth]);
  const select = (index: number, click = false, userInteraction = true) => {
    'background only';
    const item = items[index];
    if (!item) return;
    const event = { index, name: item.name ?? index };
    if (item.disabled) {
      if (click) onDisabled?.(event);
      return;
    }
    setMap(false);
    if (index !== selected) {
      if (value === undefined) setInner(event.name);
      onChange?.(event.name, event);
      if (userInteraction) void feedback();
    }
    if (click) onClick?.(event);
  };
  useImperativeHandle(
    ref,
    () => ({
      setActive: (next) => {
        'background only';
        select(tabsIndex(items, next), false, false);
      },
      scrollIntoView: scrollActive,
      updateLineStyle: scrollActive,
    }),
    [items, selected, scrolling, left, activeWidth, headerWidth, totalWidth, onChange],
  );
  const size = (setter: typeof setWidths, index: number, n: number) => {
    'background only';
    setter((previous) => (previous[index] === n ? previous : { ...previous, [index]: n }));
  };
  const lineW =
    lineWidth ??
    (lineTheme === 'text'
      ? (labels[selected] ?? 24)
      : lineTheme === 'underline'
        ? activeWidth
        : lineTheme === 'dot'
          ? 6
          : 24);
  const lineH = lineHeight ?? (lineTheme === 'underline' ? 2 : lineTheme === 'dot' ? 6 : 4);
  const milliseconds = Number.isFinite(duration) ? Math.max(0, duration) : 300;
  const hasContent = items.some((item) => item.children !== undefined);

  return {
    className,
    style,
    setViewport,
    sticky,
    offsetTop,
    scroll,
    scrolling,
    showScrollbar,
    withMap,
    color,
    inactiveColor,
    localeText,
    setWidths,
    setLabels,
    left,
    activeWidth,
    lineTheme,
    lineW,
    lineH,
    mapTitle,
    hasContent,
    swipeable,
    animated,
    heights,
    selected,
    touch,
    setDrag,
    items,
    viewport,
    select,
    drag,
    milliseconds,
    size,
    setHeights,
    loaded,
    map: withMap && map,
    setMap,
  } as const;
}
export type TabsRootState = ReturnType<typeof useTabsController>;
export type TabsRootProps = TabsProps & { render: (state: TabsRootState) => ReactNode };
export const TabsRoot = forwardRef<TabsRef, TabsRootProps>(function TabsRoot(
  { render, ...props },
  ref,
) {
  const state = useTabsController(props, ref);
  return <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>;
});

export const TabsStandard = createViewPart('TabsStandard');
export const TabsStandardHeader = createViewPart('TabsStandardHeader');
export const TabsNavScroll = createScrollPart('TabsNavScroll');
export const TabsNavTrack = createViewPart('TabsNavTrack');
export const TabsNavItem = createViewPart('TabsNavItem');
export const TabsNavLabel = createTextPart('TabsNavLabel');
export const TabsLine = createViewPart('TabsLine');
export const TabsMapToggle = createViewPart('TabsMapToggle');
export const TabsMapTitle = createTextPart('TabsMapTitle');
export const TabsMapItems = createViewPart('TabsMapItems');
export const TabsMapItem = createViewPart('TabsMapItem');
export const TabsContent = createViewPart('TabsContent');
export const TabsPanels = createViewPart('TabsPanels');
export const TabsPane = createViewPart('TabsPane');
export const TabsMapMask = createViewPart('TabsMapMask');
