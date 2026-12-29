import { SignatureFrame, SignatureContent, SignatureBoard, SignatureFooterPart, } from "./primitives/Signature.jsx";
import { SignatureRoot } from "./primitives/Signature.jsx";
import { forwardRef } from '@lynx-js/react';
import { Button } from "./Button.jsx";
import { signatureNumber } from './signatureModel.js';
import { SignatureLayers } from "./SignatureLayers.jsx";
export const Signature = forwardRef(function Signature(props, ref) {
    return (<SignatureRoot {...props} ref={ref} render={({ disabled, className, width, style, board, height, resize, disableScroll, gestures, localeText, strokes, dimensions, backgroundColor, renderFooter, actions, enableHistory, revokeText, revoke, restoreText, restore, clearText, clear, confirmText, confirm, }) => (<SignatureFrame className={`ui-signature ${disabled ? 'ui-signature-disabled' : ''} ${className}`} style={{
                width: typeof width === 'number' ? `${signatureNumber(width, 300)}px` : width,
                ...style,
            }}>
          <SignatureContent className="ui-signature-content">
            <SignatureBoard ref={board} flatten={false} className="ui-signature-board" style={{ height: `${signatureNumber(height, 150, 1)}px` }} bindlayoutchange={(event) => resize(event.detail.width, event.detail.height)} consume-slide-event={!disabled && disableScroll ? [[-180, 180]] : undefined} {...gestures} accessibility-element accessibility-label={disabled ? localeText('signature.disabled') : localeText('signature.label')}>
              <SignatureLayers strokes={strokes} width={dimensions.width} height={dimensions.height} background={backgroundColor}/>
            </SignatureBoard>
          </SignatureContent>
          <SignatureFooterPart className="ui-signature-footer">
            {renderFooter ? (renderFooter(actions)) : (<>
                {enableHistory ? (<>
                    <Button size="small" label={revokeText} onTap={revoke} disabled={!actions.canUndo}/>
                    <Button size="small" label={restoreText} onTap={restore} disabled={!actions.canRedo}/>
                  </>) : null}
                <Button size="small" label={clearText} onTap={clear}/>
                <Button size="small" label={confirmText} onTap={() => {
                    'background only';
                    confirm();
                }}/>
              </>)}
          </SignatureFooterPart>
        </SignatureFrame>)}/>);
});
