import { createViewPart, createSvgPart, createImagePart, createTextPart } from './parts.js';
import { useState } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import type { ReactNode } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';
export const number = (value: number, fallback: number, min = -Infinity, max = Infinity) =>
  Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : fallback;
import type { WatermarkProps } from '../Watermark.js';
function useWatermarkController({
  content = '',
  image = '',
  imageWidth = 100,
  imageHeight = 100,
  gutterX = 0,
  gutterY = 0,
  width = 100,
  height = 100,
  fullScreen = true,
  color = '#c9cbd4',
  size = 14,
  fontStyle = 'normal',
  fontWeight = 'normal',
  fontFamily = 'PingFang SC',
  rotate = -25,
  zIndex = 1100,
  opacity = 0.6,
  layout = 'grid',
  rootPortal = false,
  className = '',
  style,
}: WatermarkProps) {
  const [viewport, setViewport] = useState({ width: 0, height: 0 }),
    grid = watermarkGrid(viewport, width, height, gutterX, gutterY),
    tileWidth = number(width, 100, 1),
    tileHeight = number(height, 100, 1),
    fontSize = number(size, 14, 1),
    svg = /\.svg(?:[?#]|$)|^data:image\/svg\+xml/i.test(image);
  const weight: CSSProperties['fontWeight'] =
    typeof fontWeight === 'number'
      ? (String(
          Math.round(number(fontWeight, 400, 100, 900) / 100) * 100,
        ) as CSSProperties['fontWeight'])
      : fontWeight === 'bolder'
        ? 'bold'
        : fontWeight;
  return {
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
  } as const;
}
export type WatermarkRootState = NonNullable<ReturnType<typeof useWatermarkController>>;
export type WatermarkRootProps = WatermarkProps & {
  render: (state: WatermarkRootState) => ReactNode;
};
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function WatermarkRoot({ render, ...props }: WatermarkRootProps) {
  const state = useWatermarkController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}
export function watermarkGrid(
  viewport: { width: number; height: number },
  width: number,
  height: number,
  gutterX: number,
  gutterY: number,
) {
  const cellWidth = number(width, 100, 1) + number(gutterX, 0, 0),
    cellHeight = number(height, 100, 1) + number(gutterY, 0, 0);
  const columns = Math.min(2048, Math.ceil(Math.max(0, viewport.width) / cellWidth)),
    rows = Math.min(2048, Math.ceil(Math.max(0, viewport.height) / cellHeight));
  return { cellWidth, cellHeight, columns, rows, count: Math.min(2048, columns * rows) };
}

export const WatermarkFrame = createViewPart('WatermarkFrame');
export const WatermarkTile = createViewPart('WatermarkTile');
export const WatermarkMark = createViewPart('WatermarkMark');
export const WatermarkImage = createSvgPart('WatermarkImage');
export const WatermarkImageImage = createImagePart('WatermarkImageImage');
export const WatermarkText = createTextPart('WatermarkText');
