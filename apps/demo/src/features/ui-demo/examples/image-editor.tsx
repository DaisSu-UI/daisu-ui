import { useRef, useState } from '@lynx-js/react';
import { Button, ImageEditor, Img } from '@daisu-ui/ui';
import type { ImageEditorRef, ImageEditorResult } from '@daisu-ui/ui';
import photo from '../../../assets/demo-red-panda.jpg';
import { DemoGroup, ExampleBlock } from './shared.js';
import { useDemoLocale } from '../demoLocale.js';
export function ImageEditorExample() {
  const { text } = useDemoLocale();
  const [show, setShow] = useState(false), [result, setResult] = useState<ImageEditorResult>();
  const editor = useRef<ImageEditorRef>(null), current = useRef(result); current.current = result;
  return <view>
    <DemoGroup title="图片编辑"><ExampleBlock title="裁剪、旋转与翻转">
      <Button label={text('编辑图片')} onTap={() => { 'background only'; setShow(true); }} />
      <text>{text('拖动图片、双指缩放或拖动裁剪框四角；支持撤销和重做。')}</text>
      {result ? <><Img src={result.tempFilePath} width="100%" height={220} mode="aspectFit" /><text className="demo-image-editor-result">{result.width} × {result.height} · {result.fileType}</text></> : null}
    </ExampleBlock></DemoGroup>
    <ImageEditor ref={editor} show={show} src={photo} rootPortal onShowChange={setShow}
      onConfirm={next => { 'background only'; if (current.current) editor.current?.releaseResult(current.current); setResult(next); }} />
  </view>;
}
