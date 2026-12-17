import { BackdropBlur } from './BackdropBlur.js';
import { useMotionDuration } from './configContext.js';
import { useLocale } from './useLocale.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { LayerLifecycle } from './Overlay.js';
import type { TransitionName } from './Transition.js';
import { transitionTargets } from './Transition.js';
import {
  PopupRoot,
  PopupBackdrop,
  PopupContent,
  PopupAnchor,
  PopupHeader,
  PopupTitle,
  PopupBody,
  usePopupState,
} from './primitives/Popup.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { GlassBackdrop } from './GlassSurface.js';
import type { ButtonEffect, ButtonGlassOptions, GlassEffectProps } from './buttonEffect.js';
import { useButtonEffect } from './buttonEffect.js';

export type PopupPosition = 'center' | 'top' | 'right' | 'bottom' | 'left';
export type PopupCloseReason = 'modal' | 'close';
export type PopupProps = LayerLifecycle & GlassEffectProps & {
  show?: boolean;
  onChange?: (show: boolean) => void;
  onClose?: (reason: PopupCloseReason) => void;
  onClickModal?: () => void;
  position?: PopupPosition;
  transition?: TransitionName | readonly TransitionName[];
  duration?: number;
  closable?: boolean;
  /** Close control material; defaults to native Liquid Glass where supported. */
  closeButtonEffect?: ButtonEffect;
  closeButtonGlass?: ButtonGlassOptions;
  closeIconColor?: string;
  /** Optional heading, aligned left with space reserved for the close control. */
  title?: ReactNode;
  closeOnClickModal?: boolean;
  modal?: boolean;
  modalStyle?: CSSProperties;
  /** 蒙层后方的模糊半径（px），默认 0。 */
  backdropBlur?: number;
  /** Minimum overlay level; later open popups in the same host are raised above it. */
  zIndex?: number;
  lazyRender?: boolean;
  lockScroll?: boolean;
  rootPortal?: boolean;
  round?: boolean;
  safeAreaInsetBottom?: boolean;
  safeAreaBottom?: number;
  className?: string;
  style?: CSSProperties;
  children?: ReactNode;
};

const motions = {
  center: ['fade', 'zoom-in'],
  top: 'slide-down',
  right: 'slide-right',
  bottom: 'slide-up',
  left: 'slide-left',
} as const;

export function Popup({
  show = false,
  onChange,
  onClose,
  onClickModal,
  closeOnClickModal = true,
  zIndex = 10,
  rootPortal = false,
  closeButtonEffect: effect,
  ...props
}: PopupProps) {
  const closeButtonEffect = useButtonEffect(effect, 'glass');
  return (
    <PopupRoot
      show={show}
      onChange={onChange}
      onClose={onClose}
      onClickModal={onClickModal}
      closeOnClickModal={closeOnClickModal}
      zIndex={zIndex}
      rootPortal={rootPortal}
    >
      <PopupSurface {...props} closeButtonEffect={closeButtonEffect} />
    </PopupRoot>
  );
}

function PopupSurface({
  position = 'center',
  transition,
  duration: durationProp,
  closable = false,
  closeButtonEffect,
  closeButtonGlass,
  closeIconColor,
  title,
  modal = true,
  modalStyle,
  backdropBlur,
  lazyRender = true,
  lockScroll = true,
  round = false,
  safeAreaInsetBottom = false,
  safeAreaBottom = 0,
  className = '',
  style,
  children,
  effect,
  glass,
  ...lifecycle
}: PopupProps) {
  const { t } = useLocale(),
    popup = usePopupState();
  const defaultDuration = useMotionDuration('popup');
  const duration = durationProp ?? defaultDuration;
  const targets = transitionTargets(transition ?? motions[position]),
    fade = transitionTargets('fade');
  return (
    <>
      {modal ? (
        <PopupBackdrop
          {...fade}
          duration={duration}
          lockScroll={lockScroll}
          lazyRender
          destroy={false}
          className="ui-overlay"
          style={modalStyle}
        >
          <BackdropBlur radius={backdropBlur} />
        </PopupBackdrop>
      ) : null}
      <PopupAnchor
        className={`ui-popup-anchor ui-popup-anchor-${position}`}
        style={{ zIndex: popup.layer + 1 }}
      >
        <PopupContent
          {...lifecycle}
          {...targets}
          duration={duration}
          lazyRender={lazyRender}
          destroy={false}
          className={`ui-popup ui-popup-${position} ${effect === 'glass' ? 'ui-popup-glass' : ''} ${round ? 'ui-popup-round' : ''} ${className}`}
          style={{ display: 'flex', ...style }}
        >
          {effect === 'glass' ? <GlassBackdrop glass={glass} active={popup.show} thick /> : null}
          <PopupBody className="ui-popup-body">
            {title != null && title !== false ? (
              <PopupHeader
                className={`ui-popup-header ${closable ? 'ui-popup-header-closable' : ''}`}
              >
                {typeof title === 'string' || typeof title === 'number' ? (
                  <PopupTitle className="ui-popup-title">{title}</PopupTitle>
                ) : (
                  title
                )}
              </PopupHeader>
            ) : null}
            {children}
            {safeAreaInsetBottom && position === 'bottom' ? (
              <view
                className="ui-popup-safe-area"
                style={{
                  height: `${Math.max(0, Number.isFinite(safeAreaBottom) ? safeAreaBottom : 0)}px`,
                }}
              />
            ) : null}
            {closable ? (
              <LayerCloseButton
                show={popup.show}
                effect={closeButtonEffect}
                glass={closeButtonGlass}
                iconColor={closeIconColor ?? 'var(--cso-ui-layer-close-color)'}
                className="ui-popup-close"
                label={t('close.popup')}
                onClose={() => {
                  'background only';
                  popup.close('close');
                }}
              />
            ) : null}
          </PopupBody>
        </PopupContent>
      </PopupAnchor>
    </>
  );
}
