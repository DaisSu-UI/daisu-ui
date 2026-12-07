import {
  WatermarkFrame,
  WatermarkTile,
  WatermarkMark,
  WatermarkImage,
  WatermarkImageImage,
  WatermarkText,
} from './primitives/Watermark.js';
import { watermarkGrid } from './primitives/Watermark.js';
export { watermarkGrid } from './primitives/Watermark.js';
import { WatermarkRoot, number } from './primitives/Watermark.js';
import type { WatermarkRootState } from './primitives/Watermark.js';

import type { CSSProperties } from '@lynx-js/types';
import { RootPortal } from './RootPortal.js';
export type WatermarkProps = {
  content?: string;
  image?: string;
  imageWidth?: number;
  imageHeight?: number;
  gutterX?: number;
  gutterY?: number;
  width?: number;
  height?: number;
  fullScreen?: boolean;
  color?: string;
  size?: number;
  fontStyle?: 'normal' | 'italic' | 'oblique';
  fontWeight?: CSSProperties['fontWeight'] | 'bolder' | number;
  fontFamily?: string;
  rotate?: number;
  zIndex?: number;
  opacity?: number;
  layout?: 'grid' | 'staggered';
  rootPortal?: boolean;
  className?: string;
  style?: CSSProperties;
};

/** Repeated native content. No Canvas, DOM, downloaded executable code or touch interception. */
export function Watermark(props: WatermarkProps) {
  return <WatermarkRoot {...props} render={(state) => <WatermarkVisual {...state} />} />;
}
function WatermarkVisual({
  fullScreen,
  className,
  zIndex,
  opacity,
  style,
  setViewport,
  grid,
  layout,
  tileWidth,
  tileHeight,
  rotate,
  image,
  svg,
  imageWidth,
  imageHeight,
  color,
  fontSize,
  fontStyle,
  weight,
  fontFamily,
  content,
  rootPortal,
}: WatermarkRootState) {
  const layer = (
    <WatermarkFrame
      className={`ui-watermark ${fullScreen ? 'ui-watermark-fullscreen' : ''} ${className}`}
      style={{ zIndex: number(zIndex, 1100), opacity: number(opacity, 0.6, 0, 1), ...style }}
      event-through
      user-interaction-enabled={false}
      // Lynx 事件穿透不会关闭 UIKit UIView 的命中；两层都必须禁用。
      native-interaction-enabled={false}
      flatten={false}
      accessibility-element={false}
      bindlayoutchange={(event) => {
        const { width: w, height: h } = event.detail;
        if (w >= 0 && h >= 0 && Number.isFinite(w) && Number.isFinite(h))
          setViewport((previous) =>
            previous.width === w && previous.height === h ? previous : { width: w, height: h },
          );
      }}
    >
      {Array.from({ length: grid.count }, (_, index) => {
        const row = Math.floor(index / (grid.columns || 1)),
          column = index % (grid.columns || 1);
        return layout === 'staggered' && (row + column) % 2 !== 0 ? null : (
          <WatermarkTile
            className="ui-watermark-tile"
            key={index}
            style={{
              left: `${column * grid.cellWidth}px`,
              top: `${row * grid.cellHeight}px`,
              width: `${tileWidth}px`,
              height: `${tileHeight}px`,
            }}
          >
            <WatermarkMark
              className="ui-watermark-mark"
              style={{
                width: `${tileWidth}px`,
                height: `${tileHeight}px`,
                transform: `rotate(${number(rotate, -25)}deg)`,
              }}
            >
              {image ? (
                svg ? (
                  <WatermarkImage
                    className="ui-watermark-image"
                    src={image}
                    style={{
                      width: `${number(imageWidth, 100, 1)}px`,
                      height: `${number(imageHeight, 100, 1)}px`,
                    }}
                  />
                ) : (
                  <WatermarkImageImage
                    className="ui-watermark-image"
                    src={image}
                    mode="scaleToFill"
                    style={{
                      width: `${number(imageWidth, 100, 1)}px`,
                      height: `${number(imageHeight, 100, 1)}px`,
                    }}
                  />
                )
              ) : (
                <WatermarkText
                  className="ui-watermark-text"
                  style={{
                    color,
                    fontSize: `${fontSize}px`,
                    lineHeight: `${fontSize * 1.2}px`,
                    fontStyle,
                    fontWeight: weight,
                    fontFamily,
                  }}
                >
                  {content}
                </WatermarkText>
              )}
            </WatermarkMark>
          </WatermarkTile>
        );
      })}
    </WatermarkFrame>
  );
  return fullScreen && rootPortal ? <RootPortal>{layer}</RootPortal> : layer;
}
