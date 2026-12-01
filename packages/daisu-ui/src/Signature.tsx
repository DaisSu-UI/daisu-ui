import {
  SignatureFrame,
  SignatureContent,
  SignatureBoard,
  SignatureFooterPart,
} from './primitives/Signature.js';
import { SignatureRoot } from './primitives/Signature.js';

import { forwardRef } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties, TouchEvent, MouseEvent } from '@lynx-js/types';
import { Button } from './Button.js';
import { signatureNumber } from './signatureModel.js';
import { SignatureLayers } from './SignatureLayers.js';
import type { SignaturePoint, SignatureResult, SignatureStroke } from './signatureModel.js';
export type { SignaturePoint, SignatureResult, SignatureStroke } from './signatureModel.js';
export type SignatureRef = {
  init: (forceUpdate?: boolean) => Promise<void>;
  clear: () => void;
  confirm: () => SignatureResult;
  revoke: () => void;
  restore: () => void;
};
export type SignatureFooter = SignatureRef & {
  currentStep: number;
  historyList: readonly SignatureStroke[];
  canUndo: boolean;
  canRedo: boolean;
};
export type SignatureProps = {
  width?: number | string;
  height?: number;
  penColor?: string;
  lineWidth?: number;
  backgroundColor?: string;
  exportScale?: number;
  disabled?: boolean;
  disableScroll?: boolean;
  enableHistory?: boolean;
  step?: number;
  pressure?: boolean;
  minWidth?: number;
  maxWidth?: number;
  minSpeed?: number;
  clearText?: string;
  confirmText?: string;
  revokeText?: string;
  restoreText?: string;
  renderFooter?: (actions: SignatureFooter) => ReactNode;
  onStart?: (event: TouchEvent | MouseEvent) => void;
  onSigning?: (event: TouchEvent | MouseEvent) => void;
  onEnd?: (event: TouchEvent | MouseEvent) => void;
  onConfirm?: (result: SignatureResult) => void;
  onClear?: () => void;
  className?: string;
  style?: CSSProperties;
};
export type Rect = { left: number; top: number; width: number; height: number };
export type Input = TouchEvent | MouseEvent;
export type RawPoint = { x: number; y: number; time: number };
export type Gesture = {
  id?: number;
  ticket: number;
  raw: RawPoint[];
  rect?: Rect;
  stroke: SignatureStroke;
  ended?: Input;
};

export const Signature = forwardRef<SignatureRef, SignatureProps>(function Signature(props, ref) {
  return (
    <SignatureRoot
      {...props}
      ref={ref}
      render={({
        disabled,
        className,
        width,
        style,
        board,
        height,
        resize,
        disableScroll,
        gestures,
        localeText,
        strokes,
        dimensions,
        backgroundColor,
        renderFooter,
        actions,
        enableHistory,
        revokeText,
        revoke,
        restoreText,
        restore,
        clearText,
        clear,
        confirmText,
        confirm,
      }) => (
        <SignatureFrame
          className={`ui-signature ${disabled ? 'ui-signature-disabled' : ''} ${className}`}
          style={{
            width: typeof width === 'number' ? `${signatureNumber(width, 300)}px` : width,
            ...style,
          }}
        >
          <SignatureContent className="ui-signature-content">
            <SignatureBoard
              ref={board}
              flatten={false}
              className="ui-signature-board"
              style={{ height: `${signatureNumber(height, 150, 1)}px` }}
              bindlayoutchange={(event) => resize(event.detail.width, event.detail.height)}
              consume-slide-event={!disabled && disableScroll ? [[-180, 180]] : undefined}
              {...gestures}
              accessibility-element
              accessibility-label={
                disabled ? localeText('signature.disabled') : localeText('signature.label')
              }
            >
              <SignatureLayers
                strokes={strokes}
                width={dimensions.width}
                height={dimensions.height}
                background={backgroundColor}
              />
            </SignatureBoard>
          </SignatureContent>
          <SignatureFooterPart className="ui-signature-footer">
            {renderFooter ? (
              renderFooter(actions)
            ) : (
              <>
                {enableHistory ? (
                  <>
                    <Button
                      size="small"
                      label={revokeText}
                      onTap={revoke}
                      disabled={!actions.canUndo}
                    />
                    <Button
                      size="small"
                      label={restoreText}
                      onTap={restore}
                      disabled={!actions.canRedo}
                    />
                  </>
                ) : null}
                <Button size="small" label={clearText} onTap={clear} />
                <Button
                  size="small"
                  label={confirmText}
                  onTap={() => {
                    'background only';
                    confirm();
                  }}
                />
              </>
            )}
          </SignatureFooterPart>
        </SignatureFrame>
      )}
    />
  );
});
