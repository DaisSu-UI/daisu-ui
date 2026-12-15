import { useMotionDuration } from '../configContext.js';
import { createScrollPart } from './parts.js';
import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart, createImagePart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useComponentHapticFeedback } from '../useHapticFeedback.js';
import type { ReactNode } from '@lynx-js/react';

import type {
  ActionSheetProps,
  ActionSheetPanel,
  ActionSheetSelection,
  ActionSheetAction,
} from '../ActionSheet.js';
function useActionSheetController({
  actions = [],
  panels = [],
  title,
  cancelText,
  closeOnClickAction = true,
  onClose,
  onCancel,
  onSelect,
  children,
  renderClose,
  titleClassName = '',
  className = '',
  style,
  duration: durationProp,
  safeAreaInsetBottom = true,
  onChange,
  show = false,
  enableHapticFeedback = false,
  hapticFeedbackType,
  ...popup
}: ActionSheetProps) {
  const defaultDuration = useMotionDuration('actionSheet');
  const duration = durationProp ?? defaultDuration;
  const { t: localeText } = useLocale();
  const feedback = useComponentHapticFeedback({ enableHapticFeedback, hapticFeedbackType });

  const close = () => {
    'background only';
    if (!show) return;
    onChange?.(false);
    onClose?.();
  };
  const select = (selection: ActionSheetSelection) => {
    'background only';
    if (!show || selection.item.disabled || ('loading' in selection.item && selection.item.loading))
      return;
    onSelect?.(selection);
    void feedback();
    if (closeOnClickAction) close();
  };
  const multiple = panels.length > 0 && Array.isArray(panels[0]);
  const rows = (multiple ? panels : [panels]) as readonly (readonly ActionSheetPanel[])[];

  const handleActionSheetPanelPartTap =
    (
      item: ActionSheetPanel,
      rowIndex: number,
      colIndex: number,
    ): NonNullable<Parameters<typeof ActionSheetPanelPart>[0]['bindtap']> =>
    () =>
      select(multiple ? { item, rowIndex, colIndex } : { item, index: colIndex });
  const handleActionSheetActionPartTap =
    (
      item: ActionSheetAction,
      index: number,
    ): NonNullable<Parameters<typeof ActionSheetActionPart>[0]['bindtap']> =>
    () =>
      select({ item, index });
  const handleActionSheetCancelTap: NonNullable<
    Parameters<typeof ActionSheetCancel>[0]['bindtap']
  > = () => {
    'background only';
    if (!show) return;
    onCancel?.();
    close();
  };
  return {
    popup,
    show,
    duration,
    close,
    safeAreaInsetBottom,
    className,
    style,
    title,
    titleClassName,
    localeText,
    renderClose,
    children,
    panels,
    rows,
    actions,
    cancelText,
    handleActionSheetPanelPartTap,
    handleActionSheetActionPartTap,
    handleActionSheetCancelTap,
  } as const;
}
export type ActionSheetRootState = NonNullable<ReturnType<typeof useActionSheetController>>;
export type ActionSheetRootProps = ActionSheetProps & {
  render: (state: ActionSheetRootState) => ReactNode;
};
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function ActionSheetRoot({ render, ...props }: ActionSheetRootProps) {
  const state = useActionSheetController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const ActionSheetHeader = createViewPart('ActionSheetHeader');
export const ActionSheetTitle = createTextPart('ActionSheetTitle');
export const ActionSheetPanels = createViewPart('ActionSheetPanels');
export const ActionSheetPanelRow = createViewPart('ActionSheetPanelRow');
export const ActionSheetPanelPart = createViewPart('ActionSheetPanelPart');
export const ActionSheetPanelIcon = createViewPart('ActionSheetPanelIcon');
export const ActionSheetPanelImage = createImagePart('ActionSheetPanelImage');
export const ActionSheetPanelTitle = createTextPart('ActionSheetPanelTitle');
export const ActionSheetActionPart = createViewPart('ActionSheetActionPart');
export const ActionSheetLine = createViewPart('ActionSheetLine');
export const ActionSheetName = createTextPart('ActionSheetName');
export const ActionSheetDescription = createTextPart('ActionSheetDescription');
export const ActionSheetCancelWrap = createViewPart('ActionSheetCancelWrap');
export const ActionSheetCancel = createViewPart('ActionSheetCancel');

export const ActionSheetPanelScroll = createScrollPart('ActionSheetPanelScroll');
