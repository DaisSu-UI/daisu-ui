import { createContext, useContext } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import { RootPortal, RootPortalHost, useHasRootPortal } from '../RootPortal.js';
import { PopupParentContext, usePopupLayer } from '../popupLayer.js';
import { Presence } from './Presence.js';
import type { PresenceProps } from './Presence.js';
import { ButtonRoot } from './Button.js';
import type { ButtonRootProps } from './Button.js';
import { createTextPart, createViewPart } from './parts.js';
import type { ViewPartProps } from './parts.js';
import { PartStateProvider } from './state.js';
import { usePartClass } from './state.js';

export type PopupCloseReason = 'modal' | 'close';
export type PopupRootProps = {
  show?: boolean;
  onChange?: (show: boolean) => void;
  onClose?: (reason: PopupCloseReason) => void;
  onClickModal?: () => void;
  closeOnClickModal?: boolean;
  zIndex?: number;
  rootPortal?: boolean;
  children?: ReactNode;
};
export type PopupState = {
  show: boolean;
  layer: number;
  close: (reason: PopupCloseReason) => void;
  clickModal: () => void;
  release: () => void;
};
const PopupContext = createContext<PopupState | undefined>(undefined);
export function usePopupState(): Readonly<PopupState> {
  const state = useContext(PopupContext);
  if (!state) throw new Error('Popup parts and usePopupState must be used inside PopupRoot.');
  return state;
}

function PopupController({
  show = false,
  onChange,
  onClose,
  onClickModal,
  closeOnClickModal = true,
  zIndex = 10,
  rootPortal = false,
  children,
}: PopupRootProps) {
  const { layer, nested, release } = usePopupLayer(show, zIndex),
    hasPortal = useHasRootPortal();
  const close = (reason: PopupCloseReason) => {
    'background only';
    if (show) {
      onChange?.(false);
      onClose?.(reason);
    }
  };
  const clickModal = () => {
    'background only';
    if (!show) return;
    onClickModal?.();
    if (closeOnClickModal) close('modal');
  };
  const content = (
    <PopupParentContext.Provider value={layer}>
      <PopupContext.Provider value={{ show, layer, close, clickModal, release }}>
        <PartStateProvider state={{ open: show }}>{children}</PartStateProvider>
      </PopupContext.Provider>
    </PopupParentContext.Provider>
  );
  return rootPortal || (nested && hasPortal) ? <RootPortal>{content}</RootPortal> : content;
}

/** Owns controlled closing, stacking and portal context. Geometry and appearance belong to parts. */
export function PopupRoot(props: PopupRootProps) {
  const hasPortal = useHasRootPortal();
  return !hasPortal && !props.rootPortal ? (
    <RootPortalHost>
      <PopupController {...props} />
    </RootPortalHost>
  ) : (
    <PopupController {...props} />
  );
}
export type PopupBackdropProps = Omit<PresenceProps, 'show' | 'onTap'> & { lockScroll?: boolean };
/** Consumes background gestures when requested; the caller supplies the backdrop's coverage and color. */
export function PopupBackdrop({
  lockScroll = true,
  children,
  style,
  ...props
}: PopupBackdropProps) {
  const popup = usePopupState();
  return (
    <Presence
      {...props}
      show={popup.show}
      style={{ zIndex: popup.layer, ...style }}
      onTap={popup.clickModal}
      interactiveDuringLeave
    >
      <view
        style={{ width: '100%', height: '100%' }}
        event-through={false}
        consume-slide-event={lockScroll ? [[-180, 180]] : undefined}
        catchtouchmove={lockScroll ? () => {} : undefined}
      >
        {children}
      </view>
    </Presence>
  );
}
export type PopupContentProps = Omit<PresenceProps, 'show'>;
/** Releases stacking only after content leaves. Keep exactly one content part per root. */
export function PopupContent({ onAfterLeave, children, ...props }: PopupContentProps) {
  const popup = usePopupState();
  return (
    <Presence
      {...props}
      show={popup.show}
      tapMode="catch"
      onAfterLeave={() => {
        'background only';
        popup.release();
        onAfterLeave?.();
      }}
      interactiveDuringLeave
    >
      {children}
    </Presence>
  );
}
export type PopupCloseProps = Omit<ButtonRootProps, 'onTap'>;
export function PopupClose(props: PopupCloseProps) {
  const popup = usePopupState();
  return (
    <ButtonRoot
      {...props}
      tapMode="catch"
      disabled={props.disabled || !popup.show}
      onTap={() => {
        'background only';
        popup.close('close');
      }}
    />
  );
}
/** Owns stacking order only; caller supplies position and dimensions. */
export function PopupAnchor({ style, children, className, state, ...props }: ViewPartProps) {
  const popup = usePopupState();
  return (
    <view
      {...props}
      className={usePartClass(className, state)}
      style={{ ...style, zIndex: popup.layer + 1 }}
    >
      {children}
    </view>
  );
}
export const PopupHeader = createViewPart('PopupHeader');
export const PopupTitle = createTextPart('PopupTitle');
export const PopupBody = createViewPart('PopupBody');
