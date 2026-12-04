import { CurtainContent, CurtainImage } from './primitives/Curtain.js';
import { CurtainRoot } from './primitives/Curtain.js';

import type { ReactNode } from '@lynx-js/react';
import type { BaseEvent, CSSProperties, ImageErrorEvent, ImageLoadEvent } from '@lynx-js/types';
import { LayerCloseButton } from './LayerCloseButton.js';
import { Popup } from './Popup.js';
import type { PopupProps } from './Popup.js';
import { useButtonEffect } from './buttonEffect.js';
import type { LayerLifecycle } from './Overlay.js';
export type CurtainClosePosition =
  | 'inset'
  | 'top'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';
export type CurtainProps = LayerLifecycle & Pick<PopupProps, 'closeButtonEffect' | 'closeButtonGlass' | 'closeIconColor'> & {
  value: boolean;
  onChange?: (value: boolean) => void;
  src: string;
  width?: number;
  to?: string;
  closePosition?: CurtainClosePosition;
  closeOnClickModal?: boolean;
  closeOnClick?: boolean;
  zIndex?: number;
  rootPortal?: boolean;
  onNavigate?: (url: string) => void;
  onClick?: () => void;
  onClose?: (reason: 'close' | 'modal' | 'image') => void;
  onClickModal?: () => void;
  onClosed?: () => void;
  onLoad?: (event: BaseEvent<'load', ImageLoadEvent>) => void;
  onError?: (event: BaseEvent<'error', ImageErrorEvent>) => void;
  renderClose?: (close: () => void) => ReactNode;
  customCloseClass?: string;
  customCloseStyle?: CSSProperties;
  className?: string;
  style?: CSSProperties;
};

export function Curtain(props: CurtainProps) {
  const closeButtonEffect = useButtonEffect(props.closeButtonEffect, 'glass');
  return (
    <CurtainRoot
      {...props}
      render={({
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
      }) => (
        <Popup
          {...lifecycle}
          show={value && !failed}
          onChange={handlePopupChange}
          onClickModal={onClickModal}
          onAfterLeave={handlePopupAfterLeave}
          rootPortal={rootPortal}
          zIndex={zIndex}
          transition="zoom-in"
          closeOnClickModal={closeOnClickModal}
          className={`ui-curtain ${className}`}
          style={{ width: `${actualWidth}px`, ...style }}
        >
          <CurtainContent className="ui-curtain-content">
            <CurtainImage
              className="ui-curtain-image"
              src={src}
              mode="scaleToFill"
              style={{
                width: `${actualWidth}px`,
                height: `${(actualWidth * natural.height) / natural.width}px`,
              }}
              bindload={handleCurtainImageLoad}
              binderror={handleCurtainImageError}
              bindtap={handleCurtainImageTap}
            />
            {renderClose ? (
              renderClose(() => {
                'background only';
                close('close');
              })
            ) : (
              <LayerCloseButton
                show={value && !failed}
                effect={closeButtonEffect}
                glass={props.closeButtonGlass}
                iconColor={props.closeIconColor ?? (typeof customCloseStyle?.color === 'string' ? customCloseStyle.color : '#fff')}
                className={`ui-layer-close-media ui-curtain-close ui-curtain-close-${closePosition} ${customCloseClass}`}
                style={customCloseStyle}
                onClose={handleLayerCloseButtonClose}
                label={localeText('close.curtain')}
              />
            )}
          </CurtainContent>
        </Popup>
      )}
    />
  );
}
