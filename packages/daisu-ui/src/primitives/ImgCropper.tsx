import { localeScope } from '../locale.js';
import { useLocale } from '../useLocale.js';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import { cropperAspect } from '../imgCropperModel.js';
import type { ImgCropperConfig } from '../imgCropperModel.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { ImgCropperProps, ImgCropperRef } from '../ImgCropper.js';
import type { ImageEditorRef } from '../ImageEditor.js';
import { imageEditorMode } from '../imageEditorAdapter.js';
import { useConfigProvider } from '../configContext.js';
function useImgCropperController(
  {
    show,
    onShowChange,
    imgSrc = '',
    imgWidth,
    imgHeight,
    aspectRatio = '1:1',
    disabledRotate = false,
    exportScale = 2,
    maxScale = 3,
    quality = 1,
    fileType = 'png',
    cancelButtonText,
    confirmButtonText,
    autoChoose = false,
    mode: modeInput = 'auto',
    adapter,
    rootPortal = false,
    topInset = 0,
    zIndex = 1000,
    onConfirm,
    onCancel,
    onImgLoaded,
    onImgLoadError,
    onError,
    className = '',
    style,
  }: ImgCropperProps,
  ref: Ref<ImgCropperRef>,
) {
  const { locale, t: localeText } = useLocale();
  const mode = modeInput === 'native' ? 'app' : imageEditorMode(modeInput, typeof SystemInfo === 'undefined' ? '' : String(SystemInfo.platform));
  const appEditor = useRef<ImageEditorRef>(null);
  const provider = useConfigProvider();
  const appAvailable = adapter === undefined ? !!provider.imageEditorAdapter : !!adapter;
  cancelButtonText ??= localeText('common.cancel');
  confirmButtonText ??= localeText('common.done');
  const [innerShow, setShow] = useState(false),
    [override, setOverride] = useState<string>(),
    node = useRef<NodesRef | null>(null),
    closing = useRef(false);
  const visible = show ?? innerShow;
  const error = useMemo(() => {
    try {
      cropperAspect(aspectRatio);
      if (!['png', 'jpg', 'jpeg'].includes(fileType)) throw new Error('fileType 应为 png 或 jpg');
      for (const dimension of [imgWidth, imgHeight])
        if (
          dimension !== undefined &&
          !(typeof dimension === 'number' && Number.isFinite(dimension) && dimension > 0) &&
          !(
            typeof dimension === 'string' &&
            /^\d+(\.\d+)?%$/.test(dimension) &&
            parseFloat(dimension) > 0
          )
        )
          throw new Error('初始图片尺寸应为正数 px 或百分比');
      if (!Number.isFinite(exportScale) || exportScale <= 0 || exportScale > 8)
        throw new Error('exportScale 应为0–8内的正数');
      if (!Number.isFinite(maxScale) || maxScale < 1 || maxScale > 20)
        throw new Error('maxScale 应为1–20');
      if (!Number.isFinite(quality) || quality < 0 || quality > 1)
        throw new Error('quality 应为0–1');
      return '';
    } catch (reason) {
      return String(reason);
    }
  }, [aspectRatio, exportScale, maxScale, quality, fileType, imgWidth, imgHeight]);
  const state = useRef({
    visible,
    onShowChange,
    onConfirm,
    onCancel,
    onImgLoaded,
    onImgLoadError,
    onError,
    mode,
    error,
  });
  state.current = {
    visible,
    onShowChange,
    onConfirm,
    onCancel,
    onImgLoaded,
    onImgLoadError,
    onError,
    mode,
    error,
  };
  const change = (value: boolean) => {
    'background only';
    setShow(value);
    state.current.onShowChange?.(value);
  };
  const cancel = () => {
    'background only';
    if (!state.current.visible || closing.current) return;
    closing.current = true;
    change(false);
    state.current.onCancel?.();
  };
  const invoke = (method: string, params: Record<string, unknown> = {}, closed = false) => {
    'background only';
    if (state.current.mode === 'app') {
      if (!appEditor.current || (!closed && !state.current.visible)) return false;
      if (method === 'confirm') return appEditor.current.confirm();
      if (method === 'chooseImage') return appEditor.current.chooseImage();
      if (method === 'resetImg') return appEditor.current.reset();
      if (method === 'setRotate') {
        const deg = Number(params.deg);
        if (deg % 90 !== 0) return false;
        return appEditor.current.setRotate(deg);
      }
      if (method === 'revokeResult') appEditor.current.releaseResult({ tempFilePath: String(params.url) });
      return false;
    }
    if (state.current.mode !== 'browser' || !node.current || (!closed && !state.current.visible))
      return false;
    node.current.invoke({ method, params }).exec();
    return true;
  };
  useImperativeHandle(
    ref,
    () => ({
      open(src) {
        'background only';
        if (state.current.mode === 'none' || (state.current.mode === 'app' && !appAvailable) || state.current.error) {
          state.current.onError?.({
            message: state.current.error || localeText('cropper.unsupported'),
          });
          return false;
        }
        setOverride(src);
        closing.current = false;
        change(true);
        return true;
      },
      close: cancel,
      chooseImage() {
        'background only';
        return invoke('chooseImage');
      },
      confirm() {
        'background only';
        return invoke('confirm');
      },
      setRotate(deg) {
        'background only';
        return Number.isFinite(deg) && !disabledRotate && invoke('setRotate', { deg });
      },
      resetImg() {
        'background only';
        return invoke('resetImg');
      },
      revertIsAnimation(animation) {
        'background only';
        return invoke('revertIsAnimation', { animation });
      },
      downloadResult(url) {
        'background only';
        return invoke('downloadResult', { url }, true);
      },
      revokeResult(url) {
        'background only';
        invoke('revokeResult', { url }, true);
      },
    }),
    [disabledRotate, localeText, appAvailable],
  );
  useEffect(() => {
    if (visible) closing.current = false;
    if (visible && (error || mode === 'none'))
      state.current.onError?.({
        message: error || localeText('cropper.unsupported'),
        phase: 'config',
      });
  }, [visible, error, mode, localeText]);
  useEffect(() => {
    if (!visible || mode !== 'app') return;
    if (autoChoose && !(override ?? imgSrc)) {
      const timer = setTimeout(() => appEditor.current?.chooseImage(), 0);
      return () => clearTimeout(timer);
    }
  }, [visible, mode, autoChoose, override, imgSrc]);
  const inset = Math.max(0, Number.isFinite(topInset) ? topInset : 0),
    config: ImgCropperConfig & { topInset: number; autoChoose: boolean } = {
      locale: localeScope(locale, 'cropper.'),
      show: visible && !error,
      imgSrc: override ?? imgSrc,
      imgWidth,
      imgHeight,
      aspectRatio,
      disabledRotate,
      exportScale,
      maxScale,
      quality,
      fileType: fileType === 'jpeg' ? 'jpg' : fileType,
      cancelButtonText,
      confirmButtonText,
      topInset: inset,
      autoChoose,
    };
  return {
    visible,
    mode,
    error,
    rootPortal,
    zIndex,
    inset,
    node,
    className,
    style,
    config,
    state,
    closing,
    change,
    cancel,
    localeText,
    appEditor,
  } as const;
}
export type ImgCropperRootState = NonNullable<ReturnType<typeof useImgCropperController>>;
export type ImgCropperRootProps = ImgCropperProps & {
  render: (state: ImgCropperRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const ImgCropperRoot = forwardRef<ImgCropperRef, ImgCropperRootProps>(
  function ImgCropperRoot({ render, ...props }, ref) {
    const state = useImgCropperController(props, ref);
    return state == null ? null : (
      <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
    );
  },
);
