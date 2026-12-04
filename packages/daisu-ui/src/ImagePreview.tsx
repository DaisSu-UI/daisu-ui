import {
  ImagePreviewItem,
  ImagePreviewCustomIndicator,
  ImagePreviewIndex,
  ImagePreviewCustomClose,
  ImagePreviewContent,
} from './primitives/ImagePreview.js';
import { ImagePreviewRoot } from './primitives/ImagePreview.js';
import type { ImagePreviewRootState } from './primitives/ImagePreview.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { ButtonEffect, ButtonGlassOptions } from './Button.js';
import { useButtonEffect } from './buttonEffect.js';
import { LayerCloseButton } from './LayerCloseButton.js';
import { Img } from './Img.js';
import { Overlay } from './Overlay.js';
import { Swiper } from './Swiper.js';
import { ActionSheet } from './ActionSheet.js';
import { Toast } from './Toast.js';
import type { ImageSaveAdapter, ImageSaveResultEvent } from './imageSave.js';
import { useImagePreviewLongPress } from './useImagePreviewLongPress.js';
import { ImagePreviewMotion } from './ImagePreviewMotion.js';
import type { ImagePreviewSharedTransition } from './ImagePreviewMotion.js';
export type { ImagePreviewSharedTransition } from './ImagePreviewMotion.js';

export type ImagePreviewOptions = {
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
function ImagePreviewSlide({ src, enabled, onLongPress }: {
  src: string;
  enabled: boolean;
  onLongPress: () => void;
}) {
  const events = useImagePreviewLongPress(enabled, src, onLongPress);
  return <ImagePreviewItem className="ui-image-preview-item" {...events}>
    <Img src={src} width="100%" height="100%" mode="aspectFit" showLoading={false} showError={false} />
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
  const slot = (node: ReactNode) =>
    typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
  return (
    <>
      <Overlay
        show={sharedTransition ? visible || active : visible}
        duration={sharedTransition ? 0 : duration}
        rootPortal={rootPortal}
        zIndex={zIndex}
        lockScroll
        className={`ui-image-preview ${className}`}
        style={sharedTransition ? { ...style, backgroundColor: 'transparent' } : style}
        onAfterLeave={() => {
          'background only';
          closing.current = false;
          setActive(false);
        }}
      >
        <ImagePreviewStage active={active} options={sharedTransition} show={visible} index={index} src={images[index] ?? ''}
          onAfterLeave={() => { 'background only'; closing.current = false; setActive(false); }}>
        {active ? (
          <Swiper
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
              if (!state.current.visible || closing.current || isSaveMenuOpen()) return;
              setCurrent(next);
              state.current.settings.onChange?.(next);
            }}
            onClick={(clicked) => {
              'background only';
              if (!state.current.visible || closing.current || isSaveMenuOpen()) return;
              state.current.settings.onClick?.(clicked);
              if (closeOnClick) close();
            }}
            renderItem={({ item, index: itemIndex }) => (
              <ImagePreviewSlide
                src={String(item)}
                enabled={visible && !closing.current}
                onLongPress={() => {
                  'background only';
                  if (state.current.visible && !closing.current)
                    openSaveMenu(itemIndex);
                }}
              />
            )}
          />
        ) : null}
        {renderIndicator ? (
          <ImagePreviewCustomIndicator className="ui-image-preview-custom-indicator" event-through={false}>
            {slot(renderIndicator({ current: index, total: images.length }))}
          </ImagePreviewCustomIndicator>
        ) : showIndex && images.length > 1 ? (
          <ImagePreviewIndex className="ui-image-preview-index">{`${index + 1} / ${images.length}`}</ImagePreviewIndex>
        ) : null}
        {renderClose ? (
          <ImagePreviewCustomClose className="ui-image-preview-custom-close" catchtap={() => {}}>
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

function ImagePreviewStage({ options, active, ...props }: { active: boolean; options?: ImagePreviewSharedTransition } & Omit<Parameters<typeof ImagePreviewMotion>[0], 'options'>) {
  if (options && !active && !props.show) return null;
  return options ? <ImagePreviewMotion options={options} {...props} /> : <>{props.children}</>;
}
