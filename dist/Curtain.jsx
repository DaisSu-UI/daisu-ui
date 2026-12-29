import { CurtainContent, CurtainImage } from "./primitives/Curtain.jsx";
import { CurtainRoot } from "./primitives/Curtain.jsx";
import { LayerCloseButton } from "./LayerCloseButton.jsx";
import { Popup } from "./Popup.jsx";
import { useButtonEffect } from './buttonEffect.js';
export function Curtain(props) {
    const closeButtonEffect = useButtonEffect(props.closeButtonEffect, 'glass');
    return (<CurtainRoot {...props} render={({ lifecycle, value, failed, close, onClickModal, onAfterLeave, rootPortal, zIndex, closeOnClickModal, className, actualWidth, style, src, natural, renderClose, closePosition, customCloseClass, customCloseStyle, localeText, handlePopupChange, handlePopupAfterLeave, handleCurtainImageLoad, handleCurtainImageError, handleCurtainImageTap, handleLayerCloseButtonClose, }) => (<Popup {...lifecycle} show={value && !failed} onChange={handlePopupChange} onClickModal={onClickModal} onAfterLeave={handlePopupAfterLeave} rootPortal={rootPortal} zIndex={zIndex} transition="zoom-in" closeOnClickModal={closeOnClickModal} className={`ui-curtain ${className}`} style={{ width: `${actualWidth}px`, ...style }}>
          <CurtainContent className="ui-curtain-content">
            <CurtainImage className="ui-curtain-image" src={src} mode="scaleToFill" style={{
                width: `${actualWidth}px`,
                height: `${(actualWidth * natural.height) / natural.width}px`,
            }} bindload={handleCurtainImageLoad} binderror={handleCurtainImageError} bindtap={handleCurtainImageTap}/>
            {renderClose ? (renderClose(() => {
                'background only';
                close('close');
            })) : (<LayerCloseButton show={value && !failed} effect={closeButtonEffect} glass={props.closeButtonGlass} iconColor={props.closeIconColor ?? (typeof customCloseStyle?.color === 'string' ? customCloseStyle.color : '#fff')} className={`ui-layer-close-media ui-curtain-close ui-curtain-close-${closePosition} ${customCloseClass}`} style={customCloseStyle} onClose={handleLayerCloseButtonClose} label={localeText('close.curtain')}/>)}
          </CurtainContent>
        </Popup>)}/>);
}
