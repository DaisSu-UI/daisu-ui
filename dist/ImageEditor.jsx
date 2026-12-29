import { forwardRef } from '@lynx-js/react';
import { ImageEditorRoot } from "./primitives/ImageEditor.jsx";
import { ImageEditorViewport } from "./ImageEditorViewport.jsx";
import { Overlay } from "./Overlay.jsx";
import { Button } from "./Button.jsx";
export const ImageEditor = forwardRef(function ImageEditor(props, ref) {
    return <ImageEditorRoot {...props} ref={ref} render={state => <ImageEditorVisual {...state}/>}/>;
});
function ImageEditorVisual({ props, show, mode, browser, viewport, source, draft, error, loading, busy, methods, commit, t, canUndo, canRedo, retry }) {
    return <>
    {mode === 'browser' ? <daisu-image-editor-processor ref={browser.node} bindprocessorreply={browser.reply} style={{ width: '0px', height: '0px' }}/> : null}
    <Overlay show={show} rootPortal={props.rootPortal} zIndex={props.zIndex ?? 1100} duration={0} lockScroll style={{ top: `${Math.max(0, props.topInset ?? 0)}px` }}>
      <view className={`ui-image-editor ${props.className ?? ''}`} style={props.style}>
        {source ? <ImageEditorViewport key={source.uri} ref={viewport} source={source} value={draft} disabled={busy} maxScale={props.maxScale ?? 8} resizable={!props.cropOnly} onCommit={commit}/> : <view className="ui-image-editor-empty"><text className="ui-image-editor-hint">{loading ? t('imageEditor.loading') : t('imageEditor.choose')}</text>
          {!loading ? <Button label={t('imageEditor.choose')} onTap={methods.chooseImage}/> : null}</view>}
        {error ? <view className="ui-image-editor-error"><text>{error}</text><Button label={t('imageEditor.retry')} size="small" onTap={retry}/></view> : null}
        <view className="ui-image-editor-tools">
          {!props.cropOnly ? <view className="ui-image-editor-row">
            {(props.aspectRatios ?? ['original', 'free', '1:1', '4:3', '16:9']).map(aspect => <Button key={aspect} label={aspect === 'original' ? t('imageEditor.original') : aspect === 'free' ? t('imageEditor.free') : aspect} size="small" variant={draft.aspectRatio === aspect ? 'solid' : 'text'} disabled={!source || busy} onTap={() => {
                'background only';
                methods.setAspectRatio(aspect);
            }}/>)}
          </view> : null}
          <view className="ui-image-editor-row">
            <Button label={t('imageEditor.zoomIn')} size="small" disabled={!source || busy} onTap={() => {
        'background only';
        methods.zoom(1.25);
    }}/>
            <Button label={t('imageEditor.zoomOut')} size="small" disabled={!source || busy} onTap={() => {
        'background only';
        methods.zoom(0.8);
    }}/>
            {!props.disabledRotate ? <Button label={t('imageEditor.rotate')} size="small" disabled={!source || busy} onTap={() => {
            'background only';
            methods.rotate();
        }}/> : null}
            {!props.cropOnly ? <>
              <Button label={t('imageEditor.flipX')} size="small" disabled={!source || busy} onTap={() => {
            'background only';
            methods.flip('horizontal');
        }}/>
              <Button label={t('imageEditor.flipY')} size="small" disabled={!source || busy} onTap={() => {
            'background only';
            methods.flip('vertical');
        }}/>
              <Button label={t('imageEditor.undo')} size="small" disabled={!canUndo || busy} onTap={methods.undo}/>
              <Button label={t('imageEditor.redo')} size="small" disabled={!canRedo || busy} onTap={methods.redo}/>
            </> : null}
            <Button label={t('imageEditor.reset')} size="small" disabled={!source || busy} onTap={methods.reset}/>
          </view>
          <view className="ui-image-editor-actions">
            <Button label={props.cancelButtonText ?? t('common.cancel')} variant="text" onTap={methods.cancel}/>
            <Button label={props.confirmButtonText ?? t('common.done')} loading={busy} disabled={!source || loading} onTap={methods.confirm}/>
          </view>
        </view>
      </view>
    </Overlay>
  </>;
}
