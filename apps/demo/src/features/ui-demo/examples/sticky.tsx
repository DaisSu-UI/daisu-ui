import { useConfigProvider } from '@daisu-ui/ui';
import { useDemoLocale } from '../demoLocale.js';
import { useEffect, useRef, useState } from '@lynx-js/react';
import { Button, Sticky, StickyBox } from '@daisu-ui/ui';
import type { StickyRef } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
export function StickyExample(){
 const { environment } = useConfigProvider();
 const navbarOffset = 56 * environment.fontScale + (environment.statusBarHeight ?? 0);
  const { text: demoText } = useDemoLocale();
 const [show,setShow]=useState(false);
 const basic=useRef<StickyRef>(null),bounded=useRef<StickyRef>(null),offset=useRef<StickyRef>(null),boundedOffset=useRef<StickyRef>(null),dynamic=useRef<StickyRef>(null);
 const refresh=()=>{'background only';for(const sticky of [basic,bounded,offset,boundedOffset,dynamic])sticky.current?.refresh();};
 useEffect(()=>{const timer=setTimeout(()=>setShow(true),5000);return()=>clearTimeout(timer);},[]);
 return <scroll-view className="ui-demo-component-scroll" scroll-orientation="vertical" style={{zIndex:0}} bindscroll={refresh}><view className="ui-demo-component-content"><view className="demo-sticky-page"><DemoGroup title="组件类型"><ExampleBlock title="基本用法"><view className="demo-sticky-container"><Sticky ref={basic} offsetTop={navbarOffset} style={{marginLeft:'20px'}}><Button tone="success" label={demoText("基础用法")}/></Sticky></view></ExampleBlock><ExampleBlock title="相对容器"><view className="demo-sticky-container"><StickyBox><view className="demo-sticky-box"><Sticky ref={bounded} offsetTop={navbarOffset}><Button tone="alert" label={demoText("相对容器")}/></Sticky></view></StickyBox></view></ExampleBlock></DemoGroup>
 <DemoGroup title="组件样式"><ExampleBlock title="吸顶距离"><view className="demo-sticky-container"><Sticky ref={offset} offsetTop={navbarOffset + 50}><Button label={demoText("吸顶距离")}/></Sticky></view></ExampleBlock><ExampleBlock title="相对容器+吸顶距离"><view className="demo-sticky-container"><StickyBox><view className="demo-sticky-box"><Sticky ref={boundedOffset} offsetTop={navbarOffset + 150}><Button tone="alert" label={demoText("相对容器+吸顶距离")}/></Sticky></view></StickyBox></view></ExampleBlock></DemoGroup>
 <DemoGroup title="特殊样式"><ExampleBlock title="动态插入"><view className="demo-sticky-container demo-sticky-dynamic"><Button tone="info" variant="plain" label={demoText("点击插入")} onTap={()=>{ 'background only';setShow(true); }}/><Sticky ref={dynamic} offsetTop={navbarOffset} style={{marginTop:show?0:'24px'}}>{show?<Button tone="danger" label={demoText("动态生成")}/>:null}</Sticky></view></ExampleBlock></DemoGroup></view><view className="ui-demo-bottom-space"/></view></scroll-view>;
}
