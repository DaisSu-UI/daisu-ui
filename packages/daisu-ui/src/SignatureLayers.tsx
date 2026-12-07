import { memo } from '@lynx-js/react';
import type { SignatureStroke } from './signatureModel.js';
import { signatureSvg, signatureSvgRange } from './signatureModel.js';

export const SIGNATURE_LAYER_POINTS = 256;
type LayerProps = { stroke: SignatureStroke; color: string; start: number; end: number; width: number; height: number };

// Samples are append-only. A sealed range has stable props, so later drawing
// neither serializes it again nor sends its SVG back across the native bridge.
const StrokeLayer = memo(function StrokeLayer({ stroke, start, end, width, height }: LayerProps) {
  return <svg className="ui-signature-svg ui-signature-stroke" content={signatureSvgRange(stroke, start, end, width, height)} style={{ width: '100%', height: '100%' }} user-interaction-enabled={false} native-interaction-enabled={false} />;
});

export function SignatureLayers({ strokes, width, height, background }: { strokes: readonly SignatureStroke[]; width: number; height: number; background: string }) {
  return <>
    <svg className="ui-signature-svg ui-signature-background" content={signatureSvg([], width, height, background)} style={{ width: '100%', height: '100%' }} user-interaction-enabled={false} native-interaction-enabled={false} />
    {strokes.map((stroke, index) => Array.from({ length: Math.ceil(stroke.points.length / SIGNATURE_LAYER_POINTS) }, (_, chunk) => {
      const start = chunk * SIGNATURE_LAYER_POINTS;
      return <StrokeLayer key={`${index}:${start}`} stroke={stroke} color={stroke.color} start={start} end={Math.min(stroke.points.length, start + SIGNATURE_LAYER_POINTS)} width={width} height={height} />;
    }))}
  </>;
}
