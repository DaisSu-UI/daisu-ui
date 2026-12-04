import {
  ImagePreviewItem,
  ImagePreviewCustomIndicator,
  ImagePreviewIndex,
  ImagePreviewCustomClose,
  ImagePreviewContent,
} from './primitives/ImagePreview.js';
import { ImagePreviewRoot } from './primitives/ImagePreview.js';
import type { ImagePreviewRootState } from './primitives/ImagePreview.js';

import { forwardRef, runOnMainThread, useRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonEffect, ButtonGlassOptions } from './Button.js';
import { useButtonEffect } from './buttonEffect.js';
import { useConfigProvider } from './configContext.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { Img } from './Img.js';
import { Overlay } from './Overlay.js';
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

export type ImagePreviewOptions = {
  /** 双指与双击缩放，默认 true。 */
  zoomable?: boolean;
  /** 相对等比完整图片的最大倍率，默认 3，范围 1–20。 */
  maxScale?: number;
  /** 双击放大倍率，默认 2，不超过 maxScale。 */
  doubleTapScale?: number;
  /** 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 */
  swipeToClose?: boolean;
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
          'main thread'; bridge.current.sizes[index] = size;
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
  zoomable, maxScale, doubleTapScale, swipeToClose, statusBarHeight,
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
  const { environment } = useConfigProvider();
  const ios = typeof SystemInfo !== 'undefined' && String(SystemInfo.platform).toLowerCase() === 'ios';
  const bridge = usePreviewGestureBridge();
  const pager = useRef<SwiperRef>(null);
  const interaction = useRef<'tap' | 'gesture' | 'longpress'>('tap');
  const press = (itemIndex: number) => {
    'background only';
    if (!state.current.visible || closing.current || interaction.current !== 'tap') return;
    interaction.current = 'longpress'; openSaveMenu(itemIndex);
  };
  const controlsTop = statusBarHeight === undefined
    ? `calc(var(--cso-ui-safe-area-top, ${environment.statusBarHeight ?? 0}px) + 16px)`
    : `${16 + (Number.isFinite(statusBarHeight) ? Math.max(0, statusBarHeight) : 0)}px`;
  const slot = (node: ReactNode) =>
    typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
  return (
    <>
      <Overlay
        show={sharedTransition ? visible || active : visible}
        duration={sharedTransition ? 0 : duration}
        rootPortal={rootPortal}
        zIndex={zIndex}
        lockScroll={!ios}
        className={`ui-image-preview ${className}`}
        style={{ ...style, backgroundColor: 'transparent' }}
        onAfterLeave={() => {
          'background only';
          closing.current = false;
          setActive(false);
        }}
      >
        <ImagePreviewStage active={active} options={sharedTransition} show={visible} index={index} src={images[index] ?? ''} gestureBridge={bridge} backdropColor={style?.backgroundColor}
          onAfterLeave={() => { 'background only'; closing.current = false; setActive(false); }}>
        {active ? (
          <ImagePreviewGestures bridge={bridge} index={index} session={`${requestKey}:${revision}:${images[index] ?? ''}`}
            enabled={visible && !closing.current && !saveMenuVisible} zoomable={zoomable} maxScale={maxScale}
            doubleTapScale={doubleTapScale} swipeToClose={swipeToClose}
            onClaim={() => { 'background only'; interaction.current = 'gesture'; pager.current?.swipeTo(index); }}
            onPressStart={() => { 'background only'; interaction.current = 'tap'; }}
            onClick={() => { 'background only'; if (!state.current.visible || closing.current || isSaveMenuOpen() || interaction.current !== 'tap') return;
              state.current.settings.onClick?.(index); if (closeOnClick) close(); }}
            onLongPress={() => { 'background only'; press(index); }}
            onClose={close}>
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
              if (closeOnClick) close();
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
            {slot(renderClose(close))}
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
            onClose={close}
            label={localeText('close.imagePreview')}
          />
        ) : null}
        {renderContent ? (
          <ImagePreviewContent className="ui-image-preview-content" event-through={false}>
            {slot(renderContent({ current: index, total: images.length, images, close }))}
          </ImagePreviewContent>
        ) : null}
        </ImagePreviewStage>
      </Overlay>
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

function ImagePreviewStage({ options, active, gestureBridge, backdropColor, ...props }: { active: boolean; options?: ImagePreviewSharedTransition } & Omit<Parameters<typeof ImagePreviewMotion>[0], 'options'> & { gestureBridge: PreviewGestureBridge }) {
  if (options && !active && !props.show) return null;
  return options ? <ImagePreviewMotion options={options} gestureBridge={gestureBridge} backdropColor={backdropColor} {...props} /> : <>
    <view className="ui-image-preview-backdrop" style={{ backgroundColor: backdropColor }} user-interaction-enabled={false} main-thread:ref={node => {
      'main thread'; gestureBridge.current.backdrop = node;
    }} />{props.children}</>;
}
