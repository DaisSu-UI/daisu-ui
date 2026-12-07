import {
  ImagePreviewItem,
  ImagePreviewCustomIndicator,
  ImagePreviewIndex,
  ImagePreviewCustomClose,
  ImagePreviewContent,
} from './primitives/ImagePreview.js';
import { ImagePreviewRoot } from './primitives/ImagePreview.js';
import type { ImagePreviewRootState } from './primitives/ImagePreview.js';

import { forwardRef, runOnBackground, runOnMainThread, useEffect, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonEffect, ButtonGlassOptions } from './Button.js';
import { useButtonEffect } from './buttonEffect.js';
import { useConfigProvider } from './configContext.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { Img } from './Img.js';
import { Overlay } from './Overlay.js';
import type { OverlayProps } from './Overlay.js';
import { RootPortal } from './RootPortal.js';
import { Swiper } from './Swiper.js';
import type { SwiperRef } from './Swiper.js';
import { ActionSheet } from './ActionSheet.js';
import { Toast } from './Toast.js';
import type { ImageSaveAdapter, ImageSaveResultEvent } from './imageSave.js';
import { ImagePreviewGestures, ImagePreviewGestureImage, usePreviewGestureBridge } from './ImagePreviewGestures.js';
import type { PreviewGestureBridge } from './ImagePreviewGestures.js';
import { ImagePreviewMotion } from './ImagePreviewMotion.js';
import type { ImagePreviewSharedTransition } from './ImagePreviewMotion.js';
export type { ImagePreviewSharedTransition } from './ImagePreviewMotion.js';
import type { ImagePreviewGestureConfig, ImagePreviewSlideConfig, ImagePreviewSlideEvent } from './imagePreviewConfig.js';
export type { ImagePreviewGestureConfig, ImagePreviewSlideConfig, ImagePreviewInitialAlignment, ImagePreviewSlideEvent } from './imagePreviewConfig.js';

export type ImagePreviewOptions = {
  /** 双指与双击缩放，默认 true。 */
  zoomable?: boolean;
  /** 相对等比完整图片的最大倍率，默认 3，范围 1–20。 */
  maxScale?: number;
  /** 双击放大倍率，默认 2，不超过 maxScale。 */
  doubleTapScale?: number;
  /** 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 */
  swipeToClose?: boolean;
  /** 主线程缩放、初始位置、惯性与分页缓存配置。 */
  gestureConfig?: ImagePreviewGestureConfig;
  /** 主线程滑动退出方向、范围、缩放、背景与回弹配置。swipeToClose=false 时关闭退出手势。 */
  slideConfig?: ImagePreviewSlideConfig;
  /** 后台线程观察拖动开始、位移（最多约每32ms）及松手；不用于同步改变几何。 */
  onSlidingPage?: (event: ImagePreviewSlideEvent) => void;
  /** 预览视口内被状态栏占用的高度（逻辑 px）；不包含已由宿主避开的区域。 */
  statusBarHeight?: number;
  /** Optional thumbnail → fitted full image transition; missing/offscreen sources fade. */
  sharedTransition?: ImagePreviewSharedTransition;
  buttonEffect?: ButtonEffect;
  buttonGlass?: ButtonGlassOptions;
  closeIconColor?: string;
  images?: readonly string[];
  startPosition?: number;
  showIndex?: boolean;
  loop?: boolean;
  closeable?: boolean;
  closeIcon?: string;
  closeIconPosition?: 'top-left' | 'top-right';
  closeOnClick?: boolean;
  zIndex?: number;
  onOpen?: () => void;
  onClose?: () => void;
  onChange?: (index: number) => void;
  onClick?: (index: number) => void;
  onLongPress?: (index: number) => void;
  /** 默认 true；仅配置保存适配器后，长按才显示保存菜单。 */
  saveable?: boolean;
  /** 覆盖 ConfigProvider.imageSaveAdapter；null 禁用，undefined 继承。 */
  saveAdapter?: ImageSaveAdapter | null;
  onSaveResult?: (event: ImageSaveResultEvent) => void;
  /** 宿主可据此协调返回键：先关闭菜单，再关闭预览。 */
  onSaveMenuChange?: (show: boolean) => void;
};
export type ImagePreviewSlot = {
  current: number;
  total: number;
  images: readonly string[];
  close: () => void;
};
export type ImagePreviewProps = ImagePreviewOptions & {
  show?: boolean;
  onShowChange?: (show: boolean) => void;
  options?: ImagePreviewOptions;
  requestKey?: number;
  rootPortal?: boolean;
  duration?: number;
  renderClose?: (close: () => void) => ReactNode;
  renderIndicator?: (info: { current: number; total: number }) => ReactNode;
  renderContent?: (info: ImagePreviewSlot) => ReactNode;
  className?: string;
  style?: CSSProperties;
};
export type ImagePreviewRef = {
  open: (input?: readonly string[] | ImagePreviewOptions) => void;
  close: () => void;
  setActive: (index: number) => void;
  /** 返回是否关闭了保存菜单；不会取消已提交的宿主写入。 */
  closeSaveMenu: () => boolean;
};
/** Native image fitting, main-thread paging and the shared scroll-locking overlay. */
export const ImagePreview = forwardRef<ImagePreviewRef, ImagePreviewProps>(
  function ImagePreview(props, ref) {
    return (
      <ImagePreviewRoot
        {...props}
        ref={ref}
        render={(state) => <ImagePreviewVisual {...state} />}
      />
    );
  },
);
function ImagePreviewSlide({ src, index, bridge, onLongPress }: {
  src: string;
  index: number;
  bridge: PreviewGestureBridge;
  onLongPress: () => void;
}) {
  return <ImagePreviewItem className="ui-image-preview-item" bindlongpress={onLongPress}>
    <ImagePreviewGestureImage index={index} bridge={bridge}>
      <Img src={src} width="100%" height="100%" mode="aspectFit" showLoading={false} showError={false}
        onLoad={event => { 'background only'; runOnMainThread((size: { width: number; height: number }) => {
          'main thread'; bridge.current.sizes[index] = { ...size, imageKey: src };
          bridge.current.imageLoaded?.(index);
          bridge.current.imageReady?.(index);
        })({ width: event.detail.width, height: event.detail.height }); }} />
    </ImagePreviewGestureImage>
  </ImagePreviewItem>;
}
function ImagePreviewVisual({
  visible,
  duration,
  rootPortal,
  zIndex,
  className,
  style,
  closing,
  setActive,
  active,
  requestKey,
  revision,
  images,
  index,
  loop,
  state,
  setCurrent,
  closeOnClick,
  close,
  renderIndicator,
  showIndex,
  renderClose,
  closeable,
  closeIconPosition,
  localeText,
  closeIcon,
  renderContent,
  buttonEffect,
  buttonGlass,
  closeIconColor,
  sharedTransition,
  zoomable, maxScale, doubleTapScale, swipeToClose, statusBarHeight, gestureConfig, slideConfig, onSlidingPage,
  saveEnabled,
  isSaveMenuOpen,
  saveMenuVisible,
  saving,
  saveResult,
  resultKey,
  openSaveMenu,
  closeSaveMenu,
  saveImage,
  dismissSaveResult,
}: ImagePreviewRootState) {
  const resolvedButtonEffect = useButtonEffect(buttonEffect, 'glass');
  const { environment, tokens } = useConfigProvider();
  const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
  const bridge = usePreviewGestureBridge();
  const gestureLeaveCompleted = useRef(false);
  useEffect(() => { if (visible) gestureLeaveCompleted.current = false; }, [visible]);
  const closeAfterGesture = () => { 'background only'; gestureLeaveCompleted.current = true; close(); };
  const closeFromControl = () => {
    'background only';
    if (!state.current.visible || closing.current) return;
    if (!sharedTransition) { close(); return; }
    runOnMainThread(() => {
      'main thread';
      if (bridge.current.closing) return;
      // Match swipe-to-close: keep the decoded gallery and controls stable for
      // the whole native flight. The layer releases hit testing on that thread;
      // background visibility/cleanup starts only after the flight finishes.
      const driven = bridge.current.dismiss?.(() => { runOnBackground(closeAfterGesture)(); });
      if (!driven) runOnBackground(close)();
    })();
  };
  const pager = useRef<SwiperRef>(null);
  const interaction = useRef<'tap' | 'gesture' | 'longpress'>('tap');
  const press = (itemIndex: number) => {
    'background only';
    if (!state.current.visible || closing.current || interaction.current !== 'tap') return;
    interaction.current = 'longpress'; openSaveMenu(itemIndex);
  };
  // Native inline calc(var(..., fallback)) does not resolve an absent variable
  // consistently. Resolve the Provider's logical-pixel inset before styling.
  const scopedTop = tokens['--cso-ui-safe-area-top'];
  const tokenTop = scopedTop !== undefined && /^-?\d+(?:\.\d+)?(?:px)?$/.test(scopedTop.trim())
    ? Number.parseFloat(scopedTop) : NaN;
  const topInset = statusBarHeight ?? (Number.isFinite(tokenTop) ? tokenTop : environment.statusBarHeight ?? 0);
  const controlsTop = `${16 + (Number.isFinite(topInset) ? Math.max(0, topInset) : 0)}px`;
  const slot = (node: ReactNode) =>
    typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
  const finishLeave = () => {
    'background only';
    // A native leave completion can arrive after the next controlled open.
    // It must never destroy the new gallery or consume its first click.
    if (state.current.visible) return;
    closing.current = false;
    setActive(false);
  };
  return (
    <>
      <ImagePreviewLayer bridge={bridge} shared={!!sharedTransition} interactive={visible}
        show={sharedTransition ? visible || active : visible}
        duration={sharedTransition || (!visible && gestureLeaveCompleted.current) ? 0 : duration}
        rootPortal={rootPortal}
        zIndex={zIndex}
        lockScroll={!ios}
        className={`ui-image-preview ${className}`}
        // The shared motion owns fading. Presence must not briefly restore its
        // hidden opacity while the next controlled session is mounting.
        style={{ ...style, backgroundColor: 'transparent', ...(sharedTransition ? {
          opacity: 1,
        } : {}) }}
        onAfterLeave={finishLeave}
      >
        <ImagePreviewStage active={active} options={sharedTransition} show={visible} index={index} src={images[index] ?? ''} imageCount={images.length} gestureBridge={bridge} backdropColor={style?.backgroundColor}
          onAfterLeave={finishLeave}>
        {active ? (
          <ImagePreviewGestures bridge={bridge} index={index} session={`${requestKey}:${revision}`} imageKey={images[index] ?? ''} previewVisible={visible}
            enabled={visible && !closing.current && !saveMenuVisible} zoomable={zoomable} maxScale={maxScale}
            plainDismiss={!sharedTransition} dismissDuration={duration}
            gestureConfig={gestureConfig} slideConfig={slideConfig}
            onSlidingPage={onSlidingPage}
            doubleTapScale={doubleTapScale} swipeToClose={swipeToClose}
            onClaim={() => { 'background only'; interaction.current = 'gesture'; pager.current?.swipeTo(index); }}
            onPressStart={() => { 'background only'; interaction.current = 'tap'; }}
            onClick={() => { 'background only'; if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap') return;
              state.current.settings.onClick?.(index); if (closeOnClick) closeFromControl(); }}
            onLongPress={() => { 'background only'; press(index); }}
            onClose={closeAfterGesture}>
          <Swiper ref={pager}
            key={`${requestKey}:${revision}`}
            list={images}
            height="100%"
            current={index}
            autoplay={false}
            loop={loop}
            indicator={false}
            className="ui-image-preview-swiper"
            onChange={(next) => {
              'background only';
              if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap') return;
              setCurrent(next);
              state.current.settings.onChange?.(next);
            }}
            onClick={(clicked) => {
              'background only';
              if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap') return;
              state.current.settings.onClick?.(clicked);
              if (closeOnClick) closeFromControl();
            }}
            renderItem={({ item, index: itemIndex }) => (
              <ImagePreviewSlide
                src={String(item)}
                index={itemIndex} bridge={bridge} onLongPress={() => { 'background only'; press(itemIndex); }}
              />
            )}
          />
          </ImagePreviewGestures>
        ) : null}
        {renderIndicator ? (
          <ImagePreviewCustomIndicator className="ui-image-preview-custom-indicator" event-through={false}>
            {slot(renderIndicator({ current: index, total: images.length }))}
          </ImagePreviewCustomIndicator>
        ) : showIndex && images.length > 1 ? (
          <ImagePreviewIndex className="ui-image-preview-index" style={{ top: controlsTop }}>{`${index + 1} / ${images.length}`}</ImagePreviewIndex>
        ) : null}
        {renderClose ? (
          <ImagePreviewCustomClose className="ui-image-preview-custom-close" style={{ top: controlsTop }} catchtap={() => {}}>
            {slot(renderClose(closeFromControl))}
          </ImagePreviewCustomClose>
        ) : closeable ? (
          <LayerCloseButton
            show={visible}
            effect={resolvedButtonEffect}
            glass={buttonGlass}
            icon={closeIcon}
            iconColor={closeIconColor ?? '#fff'}
            className={`ui-layer-close-media ui-image-preview-close ui-image-preview-close-${closeIconPosition}`}
            style={{ top: controlsTop }}
            onClose={closeFromControl}
            label={localeText('close.imagePreview')}
          />
        ) : null}
        {renderContent ? (
          <ImagePreviewContent className="ui-image-preview-content" event-through={false}>
            {slot(renderContent({ current: index, total: images.length, images, close: closeFromControl }))}
          </ImagePreviewContent>
        ) : null}
        </ImagePreviewStage>
      </ImagePreviewLayer>
      {saveEnabled ? <>
        <ActionSheet
          show={visible && saveMenuVisible}
          rootPortal={rootPortal}
          zIndex={zIndex + 10}
          duration={duration}
          actions={[{ name: localeText(saving ? 'imagePreview.saving' : 'imagePreview.save'), loading: saving }]}
          cancelText={localeText('common.cancel')}
          closeOnClickAction={false}
          onChange={() => { 'background only'; closeSaveMenu(); }}
          onSelect={saveImage}
        />
        <Toast
          show={visible && !!saveResult}
          rootPortal={rootPortal}
          zIndex={zIndex + 20}
          requestKey={resultKey}
          msg={saveResult ? localeText(`imagePreview.${saveResult.status}`) : ''}
          iconName={saveResult?.status === 'saved' ? 'success' : saveResult?.status === 'download-started' ? 'info' : 'warning'}
          onChange={show => { 'background only'; if (!show) dismissSaveResult(); }}
        />
      </> : null}
    </>
  );
}

// Shared motion owns its entire lifetime. A second Presence would add a
// background-thread leave after the image has already reached its thumbnail.
function ImagePreviewLayer({ shared, bridge, interactive, ...props }: OverlayProps & { shared: boolean; interactive: boolean; bridge: PreviewGestureBridge }) {
  if (!shared) return <Overlay {...props} />;
  const { show, rootPortal, zIndex, style, className, lockScroll, children } = props;
  const layer = <view className={`ui-overlay ${className}`} flatten={false}
    user-interaction-enabled={interactive}
    style={{ zIndex, ...style, display: show ? 'flex' : 'none' }}
    main-thread:ref={node => { 'main thread'; bridge.current.layer = node; }}>
    <view className="ui-overlay-content" event-through={false}
      consume-slide-event={lockScroll && show ? [[-180, 180]] : undefined}
      catchtouchmove={lockScroll && show ? () => {} : undefined}>{children}</view>
  </view>;
  return rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}

function ImagePreviewStage({ options, active, gestureBridge, backdropColor, ...props }: { active: boolean; options?: ImagePreviewSharedTransition } & Omit<Parameters<typeof ImagePreviewMotion>[0], 'options'> & { gestureBridge: PreviewGestureBridge }) {
  if (options && !active && !props.show) return null;
  return options ? <ImagePreviewMotion options={options} gestureBridge={gestureBridge} backdropColor={backdropColor} {...props} /> : <>
    <view className="ui-image-preview-backdrop" style={{ backgroundColor: backdropColor }} user-interaction-enabled={false} native-interaction-enabled={false} main-thread:ref={node => {
      'main thread'; gestureBridge.current.backdrop = node;
    }} />
    <view className="ui-image-preview-gallery ui-image-preview-motion-gallery" main-thread:ref={node => {
      'main thread'; gestureBridge.current.gallery = node;
    }}>{props.children}</view></>;
}
