import { createViewPart, createSvgPart, createTextPart } from './parts.js';
import { forwardRef, useEffect, useImperativeHandle, useMemo, useState } from '@lynx-js/react';

import { barCodeLayout, encodeBarCode } from '../barCodeModel.js';

import type { ReactNode, Ref } from '@lynx-js/react';
import { PartStateProvider, controllerPartState } from './state.js';

import type { BarCodeProps, BarCodeRef } from '../BarCode.js';
function useBarCodeController(
  { onValid, onError, className = '', style, ...props }: BarCodeProps,
  ref: Ref<BarCodeRef>,
) {
  const {
    value,
    format,
    width,
    height,
    text,
    font,
    fontSize,
    fontOptions,
    textMargin,
    background,
    lineColor,
    margin,
    marginTop,
    marginBottom,
    marginLeft,
    marginRight,
    displayValue,
    textAlign,
    textPosition,
  } = props;
  const encoded = useMemo(
    () => encodeBarCode(props),
    [
      value,
      format,
      width,
      height,
      text,
      font,
      fontSize,
      fontOptions,
      textMargin,
      background,
      lineColor,
      margin,
      marginTop,
      marginBottom,
      marginLeft,
      marginRight,
      displayValue,
      textAlign,
      textPosition,
    ],
  );
  const [metrics, setMetrics] = useState<{ key: string; widths: Record<string, number> }>({
    key: '',
    widths: {},
  });
  const o = encoded.options,
    metricKey = JSON.stringify([o.font, o.fontSize, o.fontOptions, o.value, o.text, o.format]);
  const layout = useMemo(
    () => barCodeLayout(encoded, metrics.key === metricKey ? metrics.widths : {}),
    [encoded, metrics, metricKey],
  );
  useEffect(() => {
    if (encoded.valid !== undefined) onValid?.(encoded.valid);
  }, [encoded]);
  useEffect(() => {
    if (layout.error) onError?.(layout.error);
  }, [layout.error]);
  useImperativeHandle(
    ref,
    () => ({
      getSvg() {
        'background only';
        if (!layout.svg) throw layout.error ?? new Error('BarCode value is empty');
        return layout.svg;
      },
      async exportImage() {
        'background only';
        if (!layout.svg) throw layout.error ?? new Error('BarCode value is empty');
        return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(layout.svg)}`;
      },
    }),
    [layout],
  );
  return { className, encoded, o, style, value, layout, metricKey, setMetrics } as const;
}
export type BarCodeRootState = NonNullable<ReturnType<typeof useBarCodeController>>;
export type BarCodeRootProps = BarCodeProps & { render: (state: BarCodeRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export const BarCodeRoot = forwardRef<BarCodeRef, BarCodeRootProps>(function BarCodeRoot(
  { render, ...props },
  ref,
) {
  const state = useBarCodeController(props, ref);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
});

export const BarCodeFrame = createViewPart('BarCodeFrame');
export const BarCodeSvg = createSvgPart('BarCodeSvg');
export const BarCodeLabel = createTextPart('BarCodeLabel');
export const BarCodeMeasure = createTextPart('BarCodeMeasure');
