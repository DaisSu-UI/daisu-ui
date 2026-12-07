import {
  SwiperCardViewportPart,
  SwiperCardContent,
  SwiperClip,
  SwiperNative,
  SwiperTitle,
  SwiperItemPart,
  SwiperFrame,
  SwiperMeasure,
} from './primitives/Swiper.js';
import { SwiperRoot } from './primitives/Swiper.js';
import type { SwiperRootState } from './primitives/Swiper.js';

import { forwardRef, useContext, useMainThreadRef, useMemo } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, MainThread } from '@lynx-js/types';
import { Swiper as NativeSwiper, SwiperItem as NativeSwiperItem } from '@lynx-js/lynx-ui';

import { SwiperNav } from './SwiperNav.js';
import { Img } from './Img.js';
import type { ImgMode } from './imgModel.js';
import { imgDimension } from './imgModel.js';
import { swiperIndex, swiperNumber } from './swiperModel.js';
import { SwiperTouchScope } from './swiperTouchScope.js';
import { swiperCardFrame } from './swiperAnimation.js' with { runtime: 'shared' };
export type SwiperItem = string | Record<string, unknown>;
export type SwiperChangeSource = 'autoplay' | 'touch' | 'nav';
export type SwiperIndicator = {
  type?: 'dots' | 'dots-bar' | 'fraction';
  minShowNum?: number;
  showControls?: boolean;
};
export type SwiperRef = {
  swipeTo: (index: number) => void;
  swipeNext: () => void;
  swipePrev: () => void;
};
export type SwiperProps = {
  list: readonly SwiperItem[];
  current?: number;
  defaultCurrent?: number;
  onChange?: (current: number, source: SwiperChangeSource) => void;
  onClick?: (index: number, item: SwiperItem) => void;
  autoplay?: boolean;
  interval?: number;
  duration?: number;
  loop?: boolean;
  height?: number | string;
  displayMultipleItems?: number;
  previousMargin?: number;
  nextMargin?: number;
  neighborHeight?: number;
  indicator?: boolean | SwiperIndicator;
  indicatorPosition?:
    | 'left'
    | 'top-left'
    | 'top'
    | 'top-right'
    | 'bottom-left'
    | 'bottom'
    | 'bottom-right'
    | 'right';
  valueKey?: string;
  textKey?: string;
  imageMode?: ImgMode;
  renderItem?: (options: { item: SwiperItem; index: number }) => ReactNode;
  renderIndicator?: (options: { current: number; total: number }) => ReactNode;
  customIndicatorClass?: string;
  customItemClass?: string;
  customPrevClass?: string;
  customNextClass?: string;
  customTextClass?: string;
  customTextStyle?: CSSProperties;
  className?: string;
  style?: CSSProperties;
};
export type CardFrames = ReturnType<
  typeof useMainThreadRef<Record<number, MainThread.Element | undefined>>
>;
function SwiperCardViewport({
  frames,
  realIndex,
  value,
  height,
  neighborHeight,
  children,
  caption,
}: {
  frames: CardFrames;
  realIndex: number;
  value: number;
  height: number;
  neighborHeight: number;
  children: ReactNode;
  caption?: ReactNode;
}) {
  function attach(element: MainThread.Element | null) {
    'main thread';
    const registered = frames.current;
    if (!registered) return;
    if (element) registered[realIndex] = element;
    else delete registered[realIndex];
  }
  return (
    <SwiperCardViewportPart
      className="ui-swiper-card-viewport ui-swiper-image"
      style={swiperCardFrame(value, height, neighborHeight)}
      flatten={false}
      main-thread:ref={attach}
    >
      <SwiperCardContent className="ui-swiper-card-content" style={{ height: `${height}px` }}>
        {children}
      </SwiperCardContent>
      {caption}
    </SwiperCardViewportPart>
  );
}
/** Horizontal paging and touch animations run in lynx-ui's main-thread Swiper. */
export const Swiper = forwardRef<SwiperRef, SwiperProps>(function Swiper(props, ref) {
  return <SwiperRoot {...props} ref={ref} render={(state) => <SwiperVisual {...state} />} />;
});
function SwiperVisual({
  indicator,
  ready,
  before,
  viewport,
  box,
  native,
  count,
  loop,
  multiple,
  data,
  itemWidth,
  actual,
  duration,
  card,
  cardAnimation,
  cardFirstFrame,
  swipeStart,
  change,
  renderItem,
  valueKey,
  imageMode,
  textKey,
  customTextClass,
  customTextStyle,
  customItemClass,
  customPrevClass,
  customNextClass,
  draggingRef,
  onClick,
  cardFrames,
  smallHeight,
  className,
  height,
  style,
  pending,
  setBox,
  renderIndicator,
  indicatorPosition,
  customIndicatorClass,
  move,
}: SwiperRootState) {
  const childOwnsTouch = useContext(SwiperTouchScope);
  const config = typeof indicator === 'object' ? indicator : {},
    slot = (node: ReactNode) =>
      typeof node === 'string' || typeof node === 'number' ? <text>{node}</text> : node;
  // Native paging and card animation own the current frame. Rebuild slides only
  // when content/geometry changes, or when explicit neighbor classes need updating.
  const neighborClassIndex = customPrevClass || customNextClass ? actual : undefined;
  const nativeLayer = useMemo(
    () =>
      ready ? (
        <SwiperClip className="ui-swiper-clip">
          <SwiperNative
            className="ui-swiper-native"
            style={{ marginLeft: `${before}px`, width: `${viewport}px`, height: `${box.height}px` }}
          >
            <NativeSwiper
              ref={native}
              swiperKey={`${count}:${loop}:${viewport}:${multiple}:${box.height}`}
              data={data}
              itemWidth={itemWidth}
              containerWidth={viewport}
              itemHeight={box.height}
              initialIndex={actual}
              loop={loop && count > 1}
              duration={swiperNumber(duration, 300)}
              autoPlay={false}
              loopDuplicateCount={Math.min(count, Math.max(2, multiple + 1))}
              main-thread:customAnimation={card ? cardAnimation : undefined}
              customAnimationFirstScreen={card ? cardFirstFrame : undefined}
              experimentalHorizontalSwipeOnly={!childOwnsTouch}
              consumeSlideEvent={childOwnsTouch ? [] : undefined}
              mode="normal"
              modeConfig={{ align: 'start' }}
              onSwipeStart={swipeStart}
              onSwipeStop={change}
              style={{ overflow: 'visible' }}
            >
              {({ item, index, realIndex }) => {
                const content = renderItem ? (
                  slot(renderItem({ item, index }))
                ) : (
                  <Img
                    className={card ? 'ui-swiper-card-image' : 'ui-swiper-image'}
                    width="100%"
                    height={box.height}
                    src={
                      typeof item === 'string'
                        ? item
                        : typeof item[valueKey] === 'string'
                          ? (item[valueKey] as string)
                          : ''
                    }
                    mode={imageMode}
                    showLoading={false}
                    showError={false}
                  />
                );
                const caption =
                  typeof item !== 'string' && item[textKey] !== undefined ? (
                    <SwiperTitle
                      className={`ui-swiper-title ${customTextClass}`}
                      style={customTextStyle}
                    >
                      {String(item[textKey])}
                    </SwiperTitle>
                  ) : null;
                return (
                  <NativeSwiperItem>
                    <SwiperItemPart
                      className={`ui-swiper-item ${customItemClass} ${index === swiperIndex(actual - 1, count, loop) ? customPrevClass : ''} ${index === swiperIndex(actual + 1, count, loop) ? customNextClass : ''}`}
                      style={{ width: `${itemWidth}px`, height: `${box.height}px` }}
                      bindtap={() => {
                        'background only';
                        if (!draggingRef.current) onClick?.(index, item);
                      }}
                    >
                      {card ? (
                        <SwiperCardViewport
                          frames={cardFrames}
                          realIndex={realIndex}
                          value={realIndex - actual}
                          height={box.height}
                          neighborHeight={smallHeight}
                          caption={caption}
                        >
                          {content}
                        </SwiperCardViewport>
                      ) : (
                        <>
                          {content}
                          {caption}
                        </>
                      )}
                    </SwiperItemPart>
                  </NativeSwiperItem>
                );
              }}
            </NativeSwiper>
          </SwiperNative>
        </SwiperClip>
      ) : null,
    [
      ready,
      childOwnsTouch,
      before,
      viewport,
      box.height,
      count,
      loop,
      multiple,
      itemWidth,
      data,
      neighborClassIndex,
      duration,
      card,
      smallHeight,
      swipeStart,
      change,
      renderItem,
      onClick,
      customItemClass,
      customPrevClass,
      customNextClass,
      valueKey,
      textKey,
      imageMode,
      customTextClass,
      customTextStyle,
    ],
  );
  return (
    <SwiperFrame
      className={`ui-swiper ${card ? 'ui-swiper-card-motion' : ''} ${className}`}
      style={{ height: imgDimension(height, 192), ...style }}
      flatten={false}
      ios-enable-simultaneous-touch={childOwnsTouch || undefined}
      catchtouchstart={() => {
        'background only';
        // The carousel owns horizontal gestures, including starts in a router's back region.
        pending.current = null;
      }}
    >
      <SwiperMeasure
        className="ui-swiper-measure"
        flatten={false}
        user-interaction-enabled={false} native-interaction-enabled={false}
        event-through
        bindlayoutchange={(event) => {
          const { width: w, height: h } = event.detail;
          if (w >= 0 && h >= 0 && Number.isFinite(w) && Number.isFinite(h))
            setBox((previous) =>
              previous.width === w && previous.height === h ? previous : { width: w, height: h },
            );
        }}
      />
      {nativeLayer}
      {renderIndicator ? (
        slot(renderIndicator({ current: actual, total: count }))
      ) : indicator !== false ? (
        <SwiperNav
          current={actual}
          total={count}
          type={config.type}
          minShowNum={config.minShowNum}
          showControls={config.showControls}
          indicatorPosition={indicatorPosition}
          className={customIndicatorClass}
          hidePrev={!loop && actual === 0}
          hideNext={!loop && actual === count - 1}
          onSelect={(index) => move(index)}
          onChange={({ dir }) => move(actual + (dir === 'next' ? 1 : -1))}
        />
      ) : null}
    </SwiperFrame>
  );
}
