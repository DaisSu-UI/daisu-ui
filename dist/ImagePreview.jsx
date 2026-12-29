import { ImagePreviewItem, ImagePreviewCustomIndicator, ImagePreviewIndex, ImagePreviewCustomClose, ImagePreviewContent, } from "./primitives/ImagePreview.jsx";
import { ImagePreviewRoot } from "./primitives/ImagePreview.jsx";
import { forwardRef, runOnBackground, runOnMainThread, useEffect, useRef } from '@lynx-js/react';
import { useButtonEffect } from './buttonEffect.js';
import { useConfigProvider } from './configContext.js';
import { LayerCloseButton } from "./LayerCloseButton.jsx";
import { Img } from "./Img.jsx";
import { Overlay } from "./Overlay.jsx";
import { RootPortal } from "./RootPortal.jsx";
import { Swiper } from "./Swiper.jsx";
import { ActionSheet } from "./ActionSheet.jsx";
import { Toast } from "./Toast.jsx";
import { ImagePreviewGestures, ImagePreviewGestureImage, usePreviewGestureBridge } from "./ImagePreviewGestures.jsx";
import { ImagePreviewMotion } from "./ImagePreviewMotion.jsx";
/** Native image fitting, main-thread paging and the shared scroll-locking overlay. */
export const ImagePreview = forwardRef(function ImagePreview(props, ref) {
    return (<ImagePreviewRoot {...props} ref={ref} render={(state) => <ImagePreviewVisual {...state}/>}/>);
});
function ImagePreviewSlide({ src, index, bridge, onLongPress }) {
    return <ImagePreviewItem className="ui-image-preview-item" bindlongpress={onLongPress}>
    <ImagePreviewGestureImage index={index} bridge={bridge}>
      <Img src={src} width="100%" height="100%" mode="aspectFit" showLoading={false} showError={false} onLoad={event => {
            'background only';
            runOnMainThread((size) => {
                'main thread';
                bridge.current.sizes[index] = { ...size, imageKey: src };
                bridge.current.imageLoaded?.(index);
                bridge.current.imageReady?.(index);
            })({ width: event.detail.width, height: event.detail.height });
        }}/>
    </ImagePreviewGestureImage>
  </ImagePreviewItem>;
}
function ImagePreviewVisual({ visible, duration, rootPortal, zIndex, className, style, closing, setActive, active, requestKey, revision, images, index, loop, state, setCurrent, closeOnClick, close, renderIndicator, showIndex, renderClose, closeable, closeIconPosition, localeText, closeIcon, renderContent, buttonEffect, buttonGlass, closeIconColor, sharedTransition, zoomable, maxScale, doubleTapScale, swipeToClose, statusBarHeight, gestureConfig, slideConfig, onSlidingPage, saveEnabled, isSaveMenuOpen, saveMenuVisible, saving, saveResult, resultKey, openSaveMenu, closeSaveMenu, saveImage, dismissSaveResult, }) {
    const resolvedButtonEffect = useButtonEffect(buttonEffect, 'glass');
    const { environment, tokens } = useConfigProvider();
    const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
    const bridge = usePreviewGestureBridge();
    const gestureLeaveCompleted = useRef(false);
    useEffect(() => { if (visible)
        gestureLeaveCompleted.current = false; }, [visible]);
    const closeAfterGesture = () => {
        'background only';
        gestureLeaveCompleted.current = true;
        close();
    };
    const closeFromControl = () => {
        'background only';
        if (!state.current.visible || closing.current)
            return;
        if (!sharedTransition) {
            close();
            return;
        }
        runOnMainThread(() => {
            'main thread';
            if (bridge.current.closing)
                return;
            // Match swipe-to-close: keep the decoded gallery and controls stable for
            // the whole native flight. The layer releases hit testing on that thread;
            // background visibility/cleanup starts only after the flight finishes.
            const driven = bridge.current.dismiss?.(runOnBackground(closeAfterGesture));
            if (!driven)
                runOnBackground(close)();
        })();
    };
    const pager = useRef(null);
    const interaction = useRef('tap');
    const press = (itemIndex) => {
        'background only';
        if (!state.current.visible || closing.current || interaction.current !== 'tap')
            return;
        interaction.current = 'longpress';
        openSaveMenu(itemIndex);
    };
    // Native inline calc(var(..., fallback)) does not resolve an absent variable
    // consistently. Resolve the Provider's logical-pixel inset before styling.
    const scopedTop = tokens['--cso-ui-safe-area-top'];
    const tokenTop = scopedTop !== undefined && /^-?\d+(?:\.\d+)?(?:px)?$/.test(scopedTop.trim())
        ? Number.parseFloat(scopedTop) : NaN;
    const topInset = statusBarHeight ?? (Number.isFinite(tokenTop) ? tokenTop : environment.statusBarHeight ?? 0);
    const controlsTop = `${16 + (Number.isFinite(topInset) ? Math.max(0, topInset) : 0)}px`;
    const slot = (node) => typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
    const finishLeave = () => {
        'background only';
        // A native leave completion can arrive after the next controlled open.
        // It must never destroy the new gallery or consume its first click.
        if (state.current.visible)
            return;
        closing.current = false;
        setActive(false);
    };
    return (<>
      <ImagePreviewLayer bridge={bridge} shared={!!sharedTransition} interactive={visible} show={sharedTransition ? visible || active : visible} duration={sharedTransition || (!visible && gestureLeaveCompleted.current) ? 0 : duration} rootPortal={rootPortal} zIndex={zIndex} lockScroll={!ios} className={`ui-image-preview ${className}`} 
    // The shared motion owns fading. Presence must not briefly restore its
    // hidden opacity while the next controlled session is mounting.
    style={{ ...style, backgroundColor: 'transparent', ...(sharedTransition ? {
                opacity: 1,
            } : {}) }} onAfterLeave={finishLeave}>
        <ImagePreviewStage active={active} options={sharedTransition} show={visible} index={index} src={images[index] ?? ''} imageCount={images.length} gestureBridge={bridge} backdropColor={style?.backgroundColor} onAfterLeave={finishLeave}>
        {active ? (<ImagePreviewGestures bridge={bridge} index={index} session={`${requestKey}:${revision}`} imageKey={images[index] ?? ''} previewVisible={visible} enabled={visible && !closing.current && !saveMenuVisible} zoomable={zoomable} maxScale={maxScale} plainDismiss={!sharedTransition} dismissDuration={duration} gestureConfig={gestureConfig} slideConfig={slideConfig} onSlidingPage={onSlidingPage} doubleTapScale={doubleTapScale} swipeToClose={swipeToClose} onClaim={() => {
            'background only';
            interaction.current = 'gesture';
            pager.current?.swipeTo(index);
        }} onPressStart={() => {
            'background only';
            interaction.current = 'tap';
        }} onClick={() => {
                'background only';
                if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap')
                    return;
                state.current.settings.onClick?.(index);
                if (closeOnClick)
                    closeFromControl();
            }} onLongPress={() => {
            'background only';
            press(index);
        }} onClose={closeAfterGesture}>
          <Swiper ref={pager} key={`${requestKey}:${revision}`} list={images} height="100%" current={index} autoplay={false} loop={loop} indicator={false} className="ui-image-preview-swiper" onChange={(next) => {
                'background only';
                if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap')
                    return;
                setCurrent(next);
                state.current.settings.onChange?.(next);
            }} onClick={(clicked) => {
                'background only';
                if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap')
                    return;
                state.current.settings.onClick?.(clicked);
                if (closeOnClick)
                    closeFromControl();
            }} renderItem={({ item, index: itemIndex }) => (<ImagePreviewSlide src={String(item)} index={itemIndex} bridge={bridge} onLongPress={() => {
                'background only';
                press(itemIndex);
            }}/>)}/>
          </ImagePreviewGestures>) : null}
        {renderIndicator ? (<ImagePreviewCustomIndicator className="ui-image-preview-custom-indicator" event-through={false}>
            {slot(renderIndicator({ current: index, total: images.length }))}
          </ImagePreviewCustomIndicator>) : showIndex && images.length > 1 ? (<ImagePreviewIndex className="ui-image-preview-index" style={{ top: controlsTop }}>{`${index + 1} / ${images.length}`}</ImagePreviewIndex>) : null}
        {renderClose ? (<ImagePreviewCustomClose className="ui-image-preview-custom-close" style={{ top: controlsTop }} catchtap={() => { }}>
            {slot(renderClose(closeFromControl))}
          </ImagePreviewCustomClose>) : closeable ? (<LayerCloseButton show={visible} effect={resolvedButtonEffect} glass={buttonGlass} icon={closeIcon} iconColor={closeIconColor ?? '#fff'} className={`ui-layer-close-media ui-image-preview-close ui-image-preview-close-${closeIconPosition}`} style={{ top: controlsTop }} onClose={closeFromControl} label={localeText('close.imagePreview')}/>) : null}
        {renderContent ? (<ImagePreviewContent className="ui-image-preview-content" event-through={false}>
            {slot(renderContent({ current: index, total: images.length, images, close: closeFromControl }))}
          </ImagePreviewContent>) : null}
        </ImagePreviewStage>
      </ImagePreviewLayer>
      {saveEnabled ? <>
        <ActionSheet show={visible && saveMenuVisible} rootPortal={rootPortal} zIndex={zIndex + 10} duration={duration} actions={[{ name: localeText(saving ? 'imagePreview.saving' : 'imagePreview.save'), loading: saving }]} cancelText={localeText('common.cancel')} closeOnClickAction={false} onChange={() => {
            'background only';
            closeSaveMenu();
        }} onSelect={saveImage}/>
        <Toast show={visible && !!saveResult} rootPortal={rootPortal} zIndex={zIndex + 20} requestKey={resultKey} msg={saveResult ? localeText(`imagePreview.${saveResult.status}`) : ''} iconName={saveResult?.status === 'saved' ? 'success' : saveResult?.status === 'download-started' ? 'info' : 'warning'} onChange={show => {
            'background only';
            if (!show)
                dismissSaveResult();
        }}/>
      </> : null}
    </>);
}
// Shared motion owns its entire lifetime. A second Presence would add a
// background-thread leave after the image has already reached its thumbnail.
function ImagePreviewLayer({ shared, bridge, interactive, ...props }) {
    if (!shared)
        return <Overlay {...props}/>;
    const { show, rootPortal, zIndex, style, className, lockScroll, children } = props;
    const layer = <view className={`ui-overlay ${className}`} flatten={false} user-interaction-enabled={interactive} style={{ zIndex, ...style, display: show ? 'flex' : 'none' }} main-thread:ref={node => {
        'main thread';
        bridge.current.layer = node;
    }}>
    <view className="ui-overlay-content" event-through={false} consume-slide-event={lockScroll && show ? [[-180, 180]] : undefined} catchtouchmove={lockScroll && show ? () => { } : undefined}>{children}</view>
  </view>;
    return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
function ImagePreviewStage({ options, active, gestureBridge, backdropColor, ...props }) {
    if (options && !active && !props.show)
        return null;
    return options ? <ImagePreviewMotion options={options} gestureBridge={gestureBridge} backdropColor={backdropColor} {...props}/> : <>
    <view className="ui-image-preview-backdrop" style={{ backgroundColor: backdropColor }} user-interaction-enabled={false} native-interaction-enabled={false} main-thread:ref={node => {
            'main thread';
            gestureBridge.current.backdrop = node;
        }}/>
    <view className="ui-image-preview-gallery ui-image-preview-motion-gallery" main-thread:ref={node => {
            'main thread';
            gestureBridge.current.gallery = node;
        }}>{props.children}</view></>;
}
