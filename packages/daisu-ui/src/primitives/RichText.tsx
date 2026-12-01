import { createTextPart, createViewPart } from './parts.js';
import { useLocale } from '../useLocale.js';
import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
} from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';

import { useImagePreview } from '../useImagePreview.js';

import { parseRichText } from '../richTextModel.js';
import type { RichTextNode } from '../richTextModel.js';
import { validRichTextMediaId } from '../richTextMedia.js';

import type { Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { RichTextProps, RichTextRect, RichTextRef } from '../RichText.js';
function useRichTextController(
  {
    content = '',
    mediaMode = 'none',
    onMediaPlay,
    onMediaPause,
    onMediaEnded,
    onMediaTimeUpdate,
    baseUrl,
    allowDataImage = false,
    enableAnchor = false,
    selectable = false,
    tagStyle,
    classStyles,
    previewImage = true,
    loadingImage,
    errorImage,
    children,
    onLoad,
    onError,
    onLinkClick,
    onImageClick,
    onImageLoad,
    onScrollToAnchor,
    className = '',
    style,
  }: RichTextProps,
  ref: Ref<RichTextRef>,
) {
  const { locale, t: localeText } = useLocale();
  const parsed = useMemo(() => {
    try {
      return {
        ...parseRichText(content, {
          enableMedia: mediaMode === 'browser',
          baseUrl,
          allowDataImage,
          enableAnchor,
          tagStyle,
          classStyles,
        }),
        error: undefined,
      };
    } catch (reason) {
      const error = reason as Error & { code?: string };
      return {
        nodes: [],
        images: [],
        media: [] as RichTextNode[],
        headings: [],
        text: '',
        error: { source: 'parse' as const, message: error.message, code: error.code },
      };
    }
  }, [
    content,
    mediaMode,
    baseUrl,
    allowDataImage,
    enableAnchor,
    JSON.stringify(tagStyle),
    JSON.stringify(classStyles),
  ]);
  const [previewMounted, setPreviewMounted] = useState(false);
  const [width, setWidth] = useState(300),
    preview = useImagePreview();
  const anchors = useRef(new Map<string, NodesRef>()),
    alive = useRef(true),
    current = useRef(parsed),
    scrollRequest = useRef(0);
  const failedMedia = useRef(new WeakSet<RichTextNode>());
  const mediaRefs = useRef(new Map<RichTextNode, { node: NodesRef; failed: boolean }>());
  const callbacks = useRef({
    onLoad,
    onError,
    onLinkClick,
    onImageClick,
    onImageLoad,
    onScrollToAnchor,
    onMediaPlay,
    onMediaPause,
    onMediaEnded,
    onMediaTimeUpdate,
  });
  callbacks.current = {
    onLoad,
    onError,
    onLinkClick,
    onImageClick,
    onImageLoad,
    onScrollToAnchor,
    onMediaPlay,
    onMediaPause,
    onMediaEnded,
    onMediaTimeUpdate,
  };
  current.current = parsed;
  useEffect(() => {
    if (parsed.error) callbacks.current.onError?.(parsed.error);
    else callbacks.current.onLoad?.({ imageCount: parsed.images.length });
  }, [parsed]);
  useEffect(
    () => () => {
      alive.current = false;
      scrollRequest.current++;
      anchors.current.clear();
      mediaRefs.current.clear();
    },
    [],
  );
  const readAnchor = async (id: string) => {
    'background only';
    const version = current.current,
      node = anchors.current.get(id);
    if (!enableAnchor || !node || !alive.current) throw new Error('RichText anchor is unavailable');
    const rect = await new Promise<RichTextRect>((resolve, reject) =>
      node
        .invoke({
          method: 'boundingClientRect',
          params: { androidEnableTransformProps: true, iosEnableTransformProps: true },
          success: (result) => resolve(result as RichTextRect),
          fail: () => reject(new Error('RichText anchor measurement failed')),
        })
        .exec(),
    );
    if (
      !alive.current ||
      version !== current.current ||
      ![rect.top, rect.left, rect.width, rect.height].every(Number.isFinite) ||
      rect.width <= 0 ||
      rect.height <= 0
    )
      throw new Error('RichText anchor is unavailable');
    return rect;
  };
  const mediaTarget = (id: string) => {
    const matches = current.current.media.filter((node) => node.media?.id === id);
    return validRichTextMediaId(id) && matches.length === 1
      ? mediaRefs.current.get(matches[0]!)
      : undefined;
  };
  const sendMedia = (
    target: ReturnType<typeof mediaTarget>,
    method: string,
    params: Record<string, unknown> = {},
  ) => {
    'background only';
    if (!alive.current || !target || target.failed) return false;
    target.node.invoke({ method, params }).exec();
    return true;
  };
  useImperativeHandle(
    ref,
    () => ({
      playMedia(id) {
        'background only';
        return sendMedia(mediaTarget(id), 'playMedia');
      },
      pauseMedia(id) {
        'background only';
        if (id !== undefined) return sendMedia(mediaTarget(id), 'pauseMedia');
        let sent = false;
        for (const node of current.current.media)
          sent = sendMedia(mediaRefs.current.get(node), 'pauseMedia') || sent;
        return sent;
      },
      seekMedia(id, seconds) {
        'background only';
        return (
          Number.isFinite(seconds) &&
          seconds >= 0 &&
          sendMedia(mediaTarget(id), 'seekMedia', { seconds })
        );
      },
      getText() {
        'background only';
        return parsed.text;
      },
      getHeadings() {
        'background only';
        return parsed.headings.map((h) => ({ ...h }));
      },
      getAnchorRect: readAnchor,
      async scrollToAnchor(id, { offset = 0, duration = 300 } = {}) {
        'background only';
        if (!Number.isFinite(offset) || !Number.isFinite(duration) || duration < 0)
          throw new Error('Invalid anchor scroll options');
        if (!callbacks.current.onScrollToAnchor)
          throw new Error('Provide onScrollToAnchor for the parent scroll container');
        const request = ++scrollRequest.current,
          version = current.current,
          rect = await readAnchor(id);
        if (!alive.current || version !== current.current || request !== scrollRequest.current)
          throw new Error('RichText anchor scroll interrupted');
        await callbacks.current.onScrollToAnchor({ id, rect, offset, duration });
        if (!alive.current || version !== current.current || request !== scrollRequest.current)
          throw new Error('RichText anchor scroll interrupted');
      },
    }),
    [parsed, enableAnchor],
  );
  const anchor = (node: RichTextNode) =>
    node.anchor
      ? {
          ref: (ref: NodesRef | null) => {
            'background only';
            if (ref) anchors.current.set(node.anchor!, ref);
            else anchors.current.delete(node.anchor!);
          },
        }
      : {};
  return {
    children,
    anchor,
    loadingImage,
    localeText,
    errorImage,
    current,
    parsed,
    alive,
    callbacks,
    previewImage,
    setPreviewMounted,
    preview,
    width,
    Object,
    mediaRefs,
    failedMedia,
    sendMedia,
    locale,
    selectable,
    className,
    style,
    setWidth,
    previewMounted,
  } as const;
}
export type RichTextRootState = NonNullable<ReturnType<typeof useRichTextController>>;
export type RichTextRootProps = RichTextProps & { render: (state: RichTextRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const RichTextRoot = forwardRef<RichTextRef, RichTextRootProps>(function RichTextRoot(
  { render, ...props },
  ref,
) {
  const state = useRichTextController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const RichTextImageAlt = createTextPart('RichTextImageAlt');
export const RichTextMissingImage = createViewPart('RichTextMissingImage');
export const RichTextLine = createTextPart('RichTextLine');
export const RichTextTable = createViewPart('RichTextTable');
export const RichTextCell = createViewPart('RichTextCell');
export const RichTextMedia = createViewPart('RichTextMedia');
export const RichTextHr = createViewPart('RichTextHr');
export const RichTextList = createViewPart('RichTextList');
export const RichTextLi = createViewPart('RichTextLi');
export const RichTextMarker = createTextPart('RichTextMarker');
export const RichTextLiContent = createViewPart('RichTextLiContent');
export const RichTextBlock = createViewPart('RichTextBlock');
export const RichTextFrame = createViewPart('RichTextFrame');
