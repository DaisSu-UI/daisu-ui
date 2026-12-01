import { useDemoLocale } from '../demoLocale.js';
import { useRef, useState } from '@lynx-js/react';
import { Button, VideoPreview, useVideoPreview } from '@daisu-ui/ui';
import type { VideoPreviewRef } from '@daisu-ui/ui';
import poster from '../../../assets/demo-cat.png';
import { DemoGroup, ExampleBlock } from './shared.js';
const url='https://media.w3.org/2010/05/sintel/trailer.mp4';
export function VideoPreviewExample(){
  const { text: demoText, copy: demoCopy } = useDemoLocale();
 const main=useVideoPreview(),sub=useVideoPreview(),ref=useRef<VideoPreviewRef>(null),[error,setError]=useState('');
 const video={url,poster,title:'视频预览'};
 return <view className="demo-video-preview-page">
  <DemoGroup title="组件类型"><ExampleBlock title="基本用法"><Button label={demoText("点击预览视频")} onTap={()=>{'background only';main.previewVideo(video);}}/></ExampleBlock></DemoGroup>
  <DemoGroup title="特殊样式"><ExampleBlock title="多实例调用"><Button label={demoText("默认实例")} onTap={()=>{'background only';main.previewVideo(video);}}/><Button label={demoText("指定实例")} onTap={()=>{'background only';sub.previewVideo({...video,title:'指定实例预览',closePosition:'left-top'});}}/></ExampleBlock>
   <ExampleBlock title="全屏预览"><Button label={demoText("点击预览全屏视频")} onTap={()=>{'background only';main.previewVideo({...video,title:'全屏预览',fullScreen:true});}}/></ExampleBlock>
   <ExampleBlock title="组件实例调用"><Button label={demoText("通过 ref 打开")} onTap={()=>{'background only';ref.current?.open(video);}}/></ExampleBlock>
  </DemoGroup>
  {error?<text className="demo-rich-hint">{demoText(error)}</text>:null}
  <VideoPreview {...demoCopy(main.props)} ref={ref} rootPortal onError={({message})=>{'background only';setError(message);}}/>
  <VideoPreview {...demoCopy(sub.props)} rootPortal onError={({message})=>{'background only';setError(message);}}/>
 </view>;
}
