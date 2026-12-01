import { QrCodeFrame, QrCodeSurface, QrCodeSurfaceSvg, QrCodeLogo } from './primitives/QrCode.js';
import { QrCodeRoot } from './primitives/QrCode.js';

import { forwardRef } from '@lynx-js/react';
import type { CSSProperties, NodesRef, StandardProps } from '@lynx-js/types';

import type { QrCodeOptions } from './qrCodeModel.js';
export type QrCodeProps = QrCodeOptions & {
  exportMode?: 'svg' | 'browser';
  className?: string;
  style?: CSSProperties;
  onClick?: () => void;
  onError?: (error: Error) => void;
};
export type QrCodeRef = { exportImage: () => Promise<string>; getSvg: () => string };
export type ExportSignal = { id: number; url?: string; error?: string };
export type ExportElementProps = StandardProps & {
  ref?: { current: NodesRef | null };
  bindqrexport?: (event: { detail: ExportSignal }) => void;
};
declare module '@lynx-js/types' {
  interface IntrinsicElements {
    'daisu-qr-export': ExportElementProps;
  }
}
declare global {
  namespace JSX {
    interface IntrinsicElements {
      'daisu-qr-export': ExportElementProps;
    }
  }
}
export const QrCode = forwardRef<QrCodeRef, QrCodeProps>(function QrCode(props, ref) {
  return (
    <QrCodeRoot
      {...props}
      ref={ref}
      render={({
        className,
        o,
        style,
        onClick,
        text,
        localeText,
        exportMode,
        exporter,
        pending,
        onError,
        layout,
        logo,
      }) => (
        <QrCodeFrame
          className={`ui-qr-code ${className}`}
          style={{
            width: `${o?.size ?? 200}px`,
            height: `${o?.size ?? 200}px`,
            backgroundColor: o?.colorLight ?? '#fff',
            ...style,
          }}
          bindtap={onClick}
          accessibility-element
          accessibility-label={text || localeText('qrcode.label')}
        >
          {exportMode === 'browser' ? (
            <daisu-qr-export
              ref={exporter}
              className="ui-qr-code-export"
              bindqrexport={({ detail: event }: { detail: ExportSignal }) => {
                'background only';
                const request = pending.current.get(event.id);
                if (!request) return;
                clearTimeout(request.timer);
                pending.current.delete(event.id);
                if (event.url) request.resolve(event.url);
                else request.reject(new Error(event.error || '二维码导出失败'));
              }}
            />
          ) : null}
          {o?.backgroundImage && text ? (
            <QrCodeSurface
              className="ui-qr-code-surface"
              src={o.backgroundImage}
              mode="scaleToFill"
              binderror={() => {
                'background only';
                onError?.(new Error('QR background image failed'));
              }}
            />
          ) : null}
          {layout ? (
            <QrCodeSurfaceSvg className="ui-qr-code-surface" content={layout.codeSvg} />
          ) : null}
          {o?.logo && text && logo ? (
            <QrCodeLogo
              className="ui-qr-code-logo"
              style={{
                left: `${logo.x - 4}px`,
                top: `${logo.y - 4}px`,
                width: `${logo.width + 8}px`,
                height: `${logo.height + 8}px`,
                borderRadius: `${o.logoRadius}px`,
                backgroundColor: o.logoBackgroundColor,
                borderWidth: `${o.logoBorderWidth}px`,
                borderColor: o.logoBorderColor || 'transparent',
              }}
            >
              <image
                src={o.logo}
                mode="scaleToFill"
                style={{
                  position: 'absolute',
                  left: `${4 - o.logoBorderWidth}px`,
                  top: `${4 - o.logoBorderWidth}px`,
                  width: `${logo.width}px`,
                  height: `${logo.height}px`,
                  borderRadius: `${logo.radius}px`,
                }}
                binderror={() => {
                  'background only';
                  onError?.(new Error('QR logo failed'));
                }}
              />
            </QrCodeLogo>
          ) : null}
        </QrCodeFrame>
      )}
    />
  );
});
