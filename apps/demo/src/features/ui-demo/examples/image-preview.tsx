import { useDemoLocale } from '../demoLocale.js';
import { useRef, useState } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { Button, ImagePreview, SwiperNav, Upload, Switch, useImagePreview } from '@daisu-ui/ui';
import type { ImagePreviewOptions, ImagePreviewRef, ImageSaveAdapter } from '@daisu-ui/ui';
import redpanda from '../../../assets/demo-red-panda.jpg';
import capybara from '../../../assets/demo-capybara.jpg';
import panda from '../../../assets/demo-panda.jpg';
import moon from '../../../assets/demo-moon.jpg';
import meng from '../../../assets/demo-landscape.jpg';
import { DemoGroup, ExampleBlock } from './shared.js';
const images=[redpanda,capybara,panda,moon,meng],labels=['小熊猫','水豚','大熊猫','月亮','萌宠'];
// Protocol demonstration only. No native call, download or album write occurs.
const simulatedSave: ImageSaveAdapter = { save: async () => {
  'background only';
  await new Promise<void>(resolve => setTimeout(resolve, 800));
  return { status: 'unsupported' };
} };
export function ImagePreviewExample({ statusBarHeight = 0 }: { statusBarHeight?: number }){
  const { text: demoText, copy: demoCopy } = useDemoLocale();
 const preview=useImagePreview({ statusBarHeight }),custom=useImagePreview({ statusBarHeight }),saving=useImagePreview({ statusBarHeight });
 const open=(input:ImagePreviewOptions={})=>{ 'background only';preview.previewImage({images,...input}); };
 return <view className="demo-image-preview-page">
  <ThumbnailPreviewExample statusBarHeight={statusBarHeight} />
  <GestureConfigExample statusBarHeight={statusBarHeight} />
  <DemoGroup title="组件类型"><ExampleBlock title="基本用法"><Button label={demoText("预览图片")} onTap={()=>open()}/></ExampleBlock><ExampleBlock title="传入图片数组"><Button label={demoText("直接传入数组")} onTap={()=>preview.previewImage(images)}/></ExampleBlock></DemoGroup>
  <DemoGroup title="组件变体"><ExampleBlock title="指定起始位置"><Button label={demoText("从第二张开始")} onTap={()=>open({startPosition:1})}/></ExampleBlock></DemoGroup>
  <DemoGroup title="组件配置"><ExampleBlock title="隐藏页码"><Button label={demoText("不显示页码")} onTap={()=>open({showIndex:false})}/></ExampleBlock><ExampleBlock title="隐藏关闭按钮"><Button label={demoText("不显示关闭按钮")} onTap={()=>open({closeable:false})}/></ExampleBlock><ExampleBlock title="关闭按钮位置"><Button label={demoText("左上角")} onTap={()=>open({closeIconPosition:'top-left'})}/><Button label={demoText("右上角")} onTap={()=>open({closeIconPosition:'top-right'})}/></ExampleBlock><ExampleBlock title="禁用点击关闭"><Button label={demoText("点击不关闭")} onTap={()=>open({closeOnClick:false})}/></ExampleBlock><ExampleBlock title="禁用循环"><Button label={demoText("禁用循环播放")} onTap={()=>open({loop:false})}/></ExampleBlock></DemoGroup>
  <DemoGroup title="特殊用法"><ExampleBlock title="监听事件"><Button label={demoText("带事件回调")} onTap={()=>open({onOpen:()=>console.info('预览已打开'),onClose:()=>console.info('预览已关闭'),onChange:index=>console.info('当前图片索引:',index)})}/></ExampleBlock><ExampleBlock title="使用插槽"><Button label={demoText("自定义插槽")} onTap={()=>custom.previewImage({images,showIndex:false,closeOnClick:false})}/></ExampleBlock></DemoGroup>
  <DemoGroup title="图片保存适配器"><ExampleBlock title="长按保存（模拟）"><text>{demoText('模拟，不下载或写入相册；实际保存由宿主适配器提供。')}</text><Button label={demoText('体验长按保存菜单')} onTap={() => { 'background only'; saving.previewImage({ images, saveAdapter: simulatedSave, closeOnClick: false }); }}/></ExampleBlock></DemoGroup>
  <ImagePreview {...demoCopy(saving.props)} rootPortal/>
  <ImagePreview {...demoCopy(preview.props)} rootPortal/>
  <ImagePreview {...demoCopy(custom.props)} rootPortal renderIndicator={({current,total})=><SwiperNav current={current} total={total} type="dots-bar" style={{bottom:'112px'}}/>} renderContent={({current,close})=><view className="demo-image-preview-bottom"><text>{demoText(labels[current])}</text><Button size="small" label={demoText('关闭预览')} onTap={close}/></view>}/>
 </view>;
}

function GestureConfigExample({ statusBarHeight }: { statusBarHeight: number }) {
  const { text } = useDemoLocale();
  const ref = useRef<ImagePreviewRef>(null);
  return <DemoGroup title="手势配置">
    <ExampleBlock title="初始缩放与分页缓存" description="初始两倍并对齐左上角；用底部按钮切图，返回后保留当前缩放与位置。关闭重开后重置。">
      <Button label={text('体验缩放与缓存')} onTap={() => { 'background only'; ref.current?.open({ images, maxScale: 4,
        gestureConfig: { initialScale: 2, initialAlignment: 'top-left', cacheGesture: true, animationMinScale: .8, animationMaxScale: 5 } }); }} />
    </ExampleBlock>
    <ExampleBlock title="整页双向退出" description="向上或向下拖动，按钮随图片移动；不足阈值时在240ms内回弹。">
      <Button label={text('体验整页拖动')} onTap={() => { 'background only'; ref.current?.open({ images,
        slideConfig: { slideDirection: 'both', slideType: 'wholePage', scaleAnchor: 'center', lockCrossAxis: true,
          minScale: .6, closeThreshold: .12, resetPageDuration: 240 } }); }} />
    </ExampleBlock>
    <ExampleBlock title="横向退出" description="横向拖动优先退出，用底部按钮切图；竖向拖动不退出。">
      <Button label={text('体验横向退出')} onTap={() => { 'background only'; ref.current?.open({ images,
        slideConfig: { slideAxis: 'horizontal', slideDirection: 'both', lockCrossAxis: true, closeThreshold: .18 },
        onSlidingPage: event => { 'background only'; if (event.phase === 'end') console.info('preview slide', event); } }); }} />
    </ExampleBlock>
    <ImagePreview ref={ref} statusBarHeight={statusBarHeight} rootPortal closeOnClick={false}
      renderContent={({ current, total }) => <view className="demo-image-preview-bottom">
        <Button label={text('上一张')} size="small" onTap={() => { 'background only'; ref.current?.setActive((current + total - 1) % total); }} />
        <Button label={text('下一张')} size="small" onTap={() => { 'background only'; ref.current?.setActive((current + 1) % total); }} />
      </view>} />
  </DemoGroup>;
}

function ThumbnailPreviewExample({ statusBarHeight }: { statusBarHeight: number }) {
  const { text: demoText } = useDemoLocale();
  const nodes = useRef<Record<number, NodesRef | null>>({});
  const [selected, setSelected] = useState(-1), [enabled, setEnabled] = useState(true);
  const [zoomable, setZoomable] = useState(true), [swipeToClose, setSwipeToClose] = useState(true);
  return <DemoGroup title="缩略图共享转场"><ExampleBlock title="点击图片展开" description="双指或双击缩放，放大后拖动查看；原始倍率向下拖动关闭，左右滑动切图。">
    <view className="demo-shared-option"><text>{demoText('共享元素动画')}</text><Switch value={enabled} onChange={({ value }) => { 'background only'; setEnabled(value === true); }} /></view>
    <view className="demo-shared-option"><text>{demoText('缩放手势')}</text><Switch value={zoomable} onChange={({ value }) => { 'background only'; setZoomable(value === true); }} /></view>
    <view className="demo-shared-option"><text>{demoText('下拉关闭')}</text><Switch value={swipeToClose} onChange={({ value }) => { 'background only'; setSwipeToClose(value === true); }} /></view>
    <Upload readonly size={88} fileList={images.map(url => ({ url }))}
      adapter={{ chooseAndUpload: async () => null, preview: (_files, index) => { 'background only'; setSelected(index); } }}
      renderPreviewCover={({ index }) => <view ref={node => { 'background only'; nodes.current[index] = node; }} flatten={false} user-interaction-enabled={false}
        style={{ position: 'absolute', left: '0px', top: '0px', width: '100%', height: '100%', pointerEvents: 'none' }} />} />
    <ImagePreview statusBarHeight={statusBarHeight} zoomable={zoomable} swipeToClose={swipeToClose} show={selected >= 0} images={images} startPosition={Math.max(0, selected)} rootPortal
      onShowChange={show => { 'background only'; if (!show) setSelected(-1); }}
      sharedTransition={enabled ? { getSource: index => nodes.current[index], sourceRadius: 8, duration: { enter: 360, leave: 280 } } : undefined} />
  </ExampleBlock></DemoGroup>;
}
