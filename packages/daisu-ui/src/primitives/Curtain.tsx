import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createImagePart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import type { CurtainProps } from '../Curtain.js';
function useCurtainController({
  value,
  onChange,
  src,
  width,
  closePosition = 'inset',
  closeOnClickModal = false,
  closeOnClick = true,
  zIndex = 10,
  rootPortal = false,
  to,
  onNavigate,
  onClick,
  onClose,
  onClickModal,
  onClosed,
  onLoad,
  onError,
  renderClose,
  customCloseClass = '',
  customCloseStyle,
  className = '',
  style,
  onAfterLeave,
  ...lifecycle
}: CurtainProps) {
  const { t: localeText } = useLocale();

  const [natural, setNatural] = useState({ width: 300, height: 300 }),
    [failed, setFailed] = useState(false);
  const actualWidth =
    width === undefined ? natural.width : Number.isFinite(width) ? Math.max(1, width) : 300;
  const close = (reason: 'close' | 'modal' | 'image') => {
    'background only';
    if (!value || failed) return;
    onChange?.(false);
    onClose?.(reason);
  };

  const handlePopupChange: NonNullable<
    Parameters<typeof import('../Popup.js').Popup>[0]['onChange']
  > = () => {
    'background only';
    close('modal');
  };
  const handlePopupAfterLeave: NonNullable<
    Parameters<typeof import('../Popup.js').Popup>[0]['onAfterLeave']
  > = () => {
    'background only';
    onAfterLeave?.();
    onClosed?.();
  };
  const handleCurtainImageLoad: NonNullable<Parameters<typeof CurtainImage>[0]['bindload']> = (
    event,
  ) => {
    'background only';
    const { width: w, height: h } = event.detail;
    if (w > 0 && h > 0) setNatural({ width: w, height: h });
    setFailed(false);
    onLoad?.(event);
  };
  const handleCurtainImageError: NonNullable<Parameters<typeof CurtainImage>[0]['binderror']> = (
    event,
  ) => {
    'background only';
    setFailed(true);
    onError?.(event);
  };
  const handleCurtainImageTap: NonNullable<Parameters<typeof CurtainImage>[0]['bindtap']> = () => {
    'background only';
    if (!value || failed) return;
    if (to) onNavigate?.(to);
    onClick?.();
    if (closeOnClick) close('image');
  };
  const handleLayerCloseButtonClose: NonNullable<
    Parameters<typeof import('../LayerCloseButton.js').LayerCloseButton>[0]['onClose']
  > = () => {
    'background only';
    close('close');
  };
  return {
    lifecycle,
    value,
    failed,
    close,
    onClickModal,
    onAfterLeave,
    rootPortal,
    zIndex,
    closeOnClickModal,
    className,
    actualWidth,
    style,
    src,
    natural,
    renderClose,
    closePosition,
    customCloseClass,
    customCloseStyle,
    localeText,
    handlePopupChange,
    handlePopupAfterLeave,
    handleCurtainImageLoad,
    handleCurtainImageError,
    handleCurtainImageTap,
    handleLayerCloseButtonClose,
  } as const;
}
export type CurtainRootState = NonNullable<ReturnType<typeof useCurtainController>>;
export type CurtainRootProps = CurtainProps & { render: (state: CurtainRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function CurtainRoot(props: CurtainRootProps) {
  return <CurtainController key={props.src} {...props} />;
}
function CurtainController({ render, ...props }: CurtainRootProps) {
  const state = useCurtainController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const CurtainContent = createViewPart('CurtainContent');
export const CurtainImage = createImagePart('CurtainImage');
