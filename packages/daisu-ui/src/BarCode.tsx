import { BarCodeFrame, BarCodeSvg, BarCodeLabel, BarCodeMeasure } from './primitives/BarCode.js';
import { BarCodeRoot } from './primitives/BarCode.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';

import type { BarCodeOptions } from './barCodeModel.js';
export type { BarCodeFormat } from './barCodeModel.js';
export type BarCodeProps = BarCodeOptions & {
  onValid?: (valid: boolean) => void;
  onError?: (error: Error) => void;
  className?: string;
  style?: CSSProperties;
};
export type BarCodeRef = { exportImage: () => Promise<string>; getSvg: () => string };
/** Standard barcode encoders and native SVG; no DOM, Canvas, filesystem or host business API. */
export const BarCode = forwardRef<BarCodeRef, BarCodeProps>(function BarCode(props, ref) {
  return (
    <BarCodeRoot
      {...props}
      ref={ref}
      render={({ className, encoded, o, style, value, layout, metricKey, setMetrics }) => (
        <BarCodeFrame
          className={`ui-bar-code ${className}`}
          style={{
            width: `${encoded.empty ? 0 : Number.isFinite(o.width) && o.width > 0 ? o.width : 200}px`,
            height: `${encoded.empty ? 0 : Number.isFinite(o.height) && o.height > 0 ? o.height : 100}px`,
            ...style,
          }}
          accessibility-element
          accessibility-label={String(value ?? '')}
        >
          {layout.svg ? (
            <BarCodeSvg
              className="ui-bar-code-svg"
              content={layout.barSvg}
              style={{ width: `${o.width}px`, height: `${o.height}px` }}
            />
          ) : null}
          {layout.texts.map((item, i) => (
            <BarCodeLabel
              key={`label:${i}`}
              className="ui-bar-code-label"
              style={{
                left: `${item.x}px`,
                top: `${layout.textY! - layout.fontSize!}px`,
                width: `${item.width}px`,
                lineHeight: `${layout.fontSize! * 1.25}px`,
                fontFamily: o.font,
                fontSize: `${layout.fontSize}px`,
                color: o.lineColor,
                textAlign: layout.segmented ? 'center' : o.textAlign,
                fontWeight: o.fontOptions.includes('bold') ? 'bold' : 'normal',
                fontStyle: o.fontOptions.includes('italic') ? 'italic' : 'normal',
              }}
            >
              {item.text}
            </BarCodeLabel>
          ))}
          {layout.texts.map((item, i) => (
            <BarCodeMeasure
              key={`${metricKey}:${i}:${item.text}`}
              className="ui-bar-code-measure"
              style={{
                fontFamily: o.font,
                fontSize: `${o.fontSize}px`,
                fontWeight: o.fontOptions.includes('bold') ? 'bold' : 'normal',
                fontStyle: o.fontOptions.includes('italic') ? 'italic' : 'normal',
              }}
              bindlayoutchange={(event) => {
                'background only';
                const measured = event.detail.width;
                if (Number.isFinite(measured) && measured > 0)
                  setMetrics((previous) =>
                    previous.key === metricKey && previous.widths[item.text] === measured
                      ? previous
                      : {
                          key: metricKey,
                          widths: {
                            ...(previous.key === metricKey ? previous.widths : {}),
                            [item.text]: measured,
                          },
                        },
                  );
              }}
            >
              {item.text}
            </BarCodeMeasure>
          ))}
        </BarCodeFrame>
      )}
    />
  );
});
