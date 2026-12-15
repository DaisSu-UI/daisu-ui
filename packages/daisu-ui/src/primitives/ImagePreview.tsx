import { createViewPart, createTextPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import { swiperIndex } from '../swiperModel.js';
import { useConfigProvider, useMotionDuration } from '../configContext.js';
import { useImagePreviewSave } from '../useImagePreviewSave.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const emptyImages: readonly string[] = [];
import type { ImagePreviewProps, ImagePreviewOptions, ImagePreviewRef } from '../ImagePreview.js';
function useImagePreviewController(
  {
    show,
    onShowChange,
    options,
    requestKey = 0,
    rootPortal = false,
    duration: durationProp,
    renderClose,
    renderIndicator,
    renderContent,
    className = '',
    style,
    ...defaults
  }: ImagePreviewProps,
  ref: Ref<ImagePreviewRef>,
) {
  const defaultDuration = useMotionDuration('imagePreview');
  const duration = durationProp ?? defaultDuration;
  const { t: localeText } = useLocale();
  const [innerShow, setInnerShow] = useState(false),
    [imperative, setImperative] = useState<ImagePreviewOptions>({}),
    [revision, setRevision] = useState(0);
  const settings = { ...defaults, ...options, ...imperative,
    gestureConfig: { ...defaults.gestureConfig, ...options?.gestureConfig, ...imperative.gestureConfig },
    slideConfig: { ...defaults.slideConfig, ...options?.slideConfig, ...imperative.slideConfig } },
    visible = show ?? innerShow;
  const [active, setActive] = useState(visible);
  const {
    images = emptyImages,
    startPosition = 0,
    showIndex = true,
    loop = true,
    buttonEffect,
    buttonGlass,
    closeIconColor,
    sharedTransition,
    zoomable = true, maxScale = 3, doubleTapScale = 2, swipeToClose = true, statusBarHeight, gestureConfig, slideConfig, onSlidingPage,
    closeable = true,
    closeIcon = 'close',
    closeIconPosition = 'top-right',
    closeOnClick = true,
    zIndex = 1000,
  } = settings;
  const wasVisible = useRef(false);
  const resetInputs = useRef({ requestKey, revision, startPosition, images });
  const [current, setCurrent] = useState(() => swiperIndex(startPosition, images.length, false));
  // A newly opened session must expose its requested image in the first render.
  // Effects synchronize paging state later; the transition must not capture the
  // previous session's image/thumbnail while that synchronization is pending.
  const resetPending = visible && (!wasVisible.current
    || resetInputs.current.requestKey !== requestKey || resetInputs.current.revision !== revision
    || resetInputs.current.startPosition !== startPosition || resetInputs.current.images !== images);
  const index = swiperIndex(resetPending ? startPosition : current, images.length, false);
  const state = useRef({ visible, index, settings, onShowChange }),
    closing = useRef(false);
  state.current = { visible, index, settings, onShowChange };
  const config = useConfigProvider();
  const save = useImagePreviewSave({
    visible, requestKey, revision, images, settings,
    adapter: settings.saveAdapter === undefined ? config.imageSaveAdapter : settings.saveAdapter,
  });
  const close = () => {
    'background only';
    if (!state.current.visible || closing.current) return;
    closing.current = true;
    save.resetSave();
    setInnerShow(false);
    state.current.onShowChange?.(false);
  };
  useImperativeHandle(
    ref,
    () => ({
      open(input) {
        'background only';
        save.resetSave();
        setImperative(
          input === undefined
            ? {}
            : Array.isArray(input)
              ? { images: input }
              : (input as ImagePreviewOptions),
        );
        setRevision((value) => value + 1);
        closing.current = false;
        setInnerShow(true);
        state.current.onShowChange?.(true);
      },
      close,
      closeSaveMenu: save.closeSaveMenu,
      setActive(value) {
        'background only';
        setCurrent(swiperIndex(value, state.current.settings.images?.length ?? 0, false));
      },
    }),
    [],
  );
  useEffect(() => {
    if (!visible) return;
    resetInputs.current = { requestKey, revision, startPosition, images };
    setActive(true);
    closing.current = false;
    setCurrent(swiperIndex(startPosition, images.length, false));
  }, [visible, requestKey, revision, startPosition, images]);
  useEffect(() => {
    if (visible && !wasVisible.current) state.current.settings.onOpen?.();
    else if (!visible && wasVisible.current) state.current.settings.onClose?.();
    wasVisible.current = visible;
  }, [visible]);
  return {
    ...save,
    visible,
    duration,
    rootPortal,
    zIndex,
    className,
    style,
    closing,
    setActive,
    // Mount the gallery on the opening render; waiting for the effect adds a
    // second native commit before measurement and decoding can begin.
    active: active || visible,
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
    sharedTransition,
    zoomable, maxScale, doubleTapScale, swipeToClose, statusBarHeight, gestureConfig, slideConfig, onSlidingPage,
    buttonEffect,
    buttonGlass,
    closeIconColor,
  } as const;
}
export type ImagePreviewRootState = NonNullable<ReturnType<typeof useImagePreviewController>>;
export type ImagePreviewRootProps = ImagePreviewProps & {
  render: (state: ImagePreviewRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const ImagePreviewRoot = forwardRef<ImagePreviewRef, ImagePreviewRootProps>(
  function ImagePreviewRoot({ render, ...props }, ref) {
    const state = useImagePreviewController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);

export const ImagePreviewItem = createViewPart('ImagePreviewItem');
export const ImagePreviewCustomIndicator = createViewPart('ImagePreviewCustomIndicator');
export const ImagePreviewIndex = createTextPart('ImagePreviewIndex');
export const ImagePreviewCustomClose = createViewPart('ImagePreviewCustomClose');
export const ImagePreviewContent = createViewPart('ImagePreviewContent');
