import { afterEach, beforeEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { createRef } from '@lynx-js/react';
import type { SwiperProps } from './Swiper.js';
const { observed }=rstest.hoisted(()=>({observed:{props:null as SwiperProps|null}}));
// Native paging is exercised by the browser; keep preview lifecycle/slots real.
rstest.mock('./Swiper.js',()=>({Swiper:(props:SwiperProps)=>{observed.props=props;return <view className="preview-test-swiper">{props.list.map((item,index)=><view key={index}>{props.renderItem?.({item,index})}</view>)}</view>;}}));
import { ImagePreview } from './ImagePreview.js';
import type { ImagePreviewRef } from './ImagePreview.js';
import { useImagePreview } from './useImagePreview.js';
import { ConfigProvider } from './ConfigProvider.js';
import { RootPortalHost } from './RootPortal.js';
import { ImagePreviewRoot } from './primitives/ImagePreview.js';
import type { ImagePreviewRootState } from './primitives/ImagePreview.js';
const images=['first.jpg','second.jpg','third.jpg'];
test('preview configuration merges each field across defaults, options and ref sessions without leaking previous overrides', async () => {
 const ref = createRef<ImagePreviewRef>();
 let state: ImagePreviewRootState;
 const sliding = rstest.fn();
 render(<ImagePreviewRoot ref={ref} images={images}
   gestureConfig={{ minScale: .8, initialScale: 1.5, cacheGesture: true }}
   slideConfig={{ slideAxis: 'horizontal', resetPageDuration: 300 }}
   options={{ gestureConfig: { initialScale: 2 }, slideConfig: { slideDirection: 'both' }, onSlidingPage: sliding }}
   render={value => { state = value; return <view />; }} />);
 ref.current!.open({ gestureConfig: { speed: 2 }, slideConfig: { resetPageDuration: 0 } });
 await waitFor(() => expect(state.gestureConfig).toEqual({ minScale: .8, initialScale: 2, cacheGesture: true, speed: 2 }));
 expect(state!.slideConfig).toEqual({ slideAxis: 'horizontal', slideDirection: 'both', resetPageDuration: 0 });
 state!.onSlidingPage?.({ index: 0, phase: 'end', offset: { x: 80, y: 0 }, slideOffset: { x: 80, y: 0 }, viewport: { width: 360, height: 675 }, scale: .8, opacity: .5, willClose: true });
 expect(sliding).toHaveBeenCalledTimes(1);
 ref.current!.close(); ref.current!.open(images);
 await waitFor(() => expect(state.gestureConfig).toEqual({ minScale: .8, initialScale: 2, cacheGesture: true }));
 expect(state!.slideConfig).toEqual({ slideAxis: 'horizontal', slideDirection: 'both', resetPageDuration: 300 });
});
test('iOS preview uses simultaneous touch and relinquishes host blocking; Android retains its visible overlay lock', async () => {
 const info = globalThis.SystemInfo as { platform: string }, original = info.platform;
 try {
  for (const platform of ['iOS', 'Android']) {
   Object.assign(info, { platform });
   const screen = render(<ImagePreview show images={images} duration={0} />);
   const ios = platform === 'iOS';
   expect(screen.container.querySelector('.ui-image-preview-gestures')!.getAttribute('ios-enable-simultaneous-touch')).toBe(ios ? 'true' : null);
   expect(screen.container.querySelector('.ui-overlay-content')!.getAttribute('consume-slide-event')).toBe(ios ? null : '[[-180,180]]');
   screen.rerender(<ImagePreview show={false} images={images} duration={0} />);
   await waitFor(() => expect((screen.container.querySelector('.ui-image-preview') as HTMLElement).style.display).toBe('none'));
   expect(screen.container.querySelector('.ui-overlay-content')!.getAttribute('consume-slide-event')).toBeNull();
   cleanup();
  }
 } finally { Object.assign(info, { platform: original }); }
});
test('preview controls and page number share the host inset through RootPortal and accept an explicit zero', async () => {
 const content = (inset?: number) => <ConfigProvider environment={{ statusBarHeight: 54 }}><RootPortalHost>
  <ImagePreview show images={images} statusBarHeight={inset} />
 </RootPortalHost></ConfigProvider>;
 const screen = render(content());
 await waitFor(() => expect(screen.container.querySelector('.ui-image-preview-close')).toBeTruthy());
 for (const selector of ['.ui-image-preview-close', '.ui-image-preview-index'])
  expect((screen.container.querySelector(selector) as HTMLElement).style.top).toBe('70px');
 screen.rerender(content(0));
 for (const selector of ['.ui-image-preview-close', '.ui-image-preview-index'])
  expect((screen.container.querySelector(selector) as HTMLElement).style.top).toBe('16px');
 screen.rerender(content(48));
 for (const selector of ['.ui-image-preview-close', '.ui-image-preview-index'])
  expect((screen.container.querySelector(selector) as HTMLElement).style.top).toBe('64px');
});
beforeEach(()=>{observed.props=null;});afterEach(()=>{cleanup();rstest.useRealTimers();});
test('ImagePreview clamps the start index, preserves fitting and gates close requests and callbacks',async()=>{
 const change=rstest.fn(),opened=rstest.fn(),closed=rstest.fn(),click=rstest.fn();const screen=render(<ImagePreview show images={images} startPosition={100} onShowChange={change} onOpen={opened} onClose={closed} onClick={click}/>);
 await waitFor(()=>expect(screen.getByText('3 / 3')).toBeTruthy());expect(opened).toHaveBeenCalledTimes(1);expect(observed.props!.autoplay).toBe(false);expect(screen.container.querySelector('image')!.getAttribute('mode')).toBe('aspectFit');observed.props!.onClick!(2,images[2]!);observed.props!.onClick!(2,images[2]!);expect(change).toHaveBeenCalledTimes(1);expect(click).toHaveBeenCalledWith(2);
 screen.rerender(<ImagePreview show={false} images={images} onClose={closed}/>);await waitFor(()=>expect(closed).toHaveBeenCalledTimes(1));
});
test('ImagePreview changes slides, handles long press and independently configures close icon/index/content',async()=>{
 const change=rstest.fn(),press=rstest.fn(),close=rstest.fn();const screen=render(<ImagePreview show images={images} closeOnClick={false} closeIconPosition="top-left" onShowChange={close} onChange={change} onLongPress={press}/>);
 await waitFor(()=>expect(observed.props).toBeTruthy());observed.props!.onClick!(0,images[0]!);expect(close).not.toHaveBeenCalled();observed.props!.onChange!(1,'touch');expect(change).toHaveBeenCalledWith(1);await waitFor(()=>expect(screen.getByText('2 / 3')).toBeTruthy());
 fireEvent(screen.container.querySelector('.ui-image-preview-item')!,Object.assign(new Event('bindEvent:longpress'),{eventType:'bindEvent',eventName:'longpress',detail:{}}));expect(press).toHaveBeenCalledWith(0);fireEvent.tap(screen.container.querySelector('.ui-image-preview-close-top-left')!,{eventType:'catchEvent'});expect(close).toHaveBeenCalledWith(false);
 screen.rerender(<ImagePreview show images={images} closeable={false} showIndex={false} renderIndicator={({current,total})=><text>{`${current} of ${total}`}</text>} renderContent={({current})=><text>{`说明${current}`}</text>}/>);expect(screen.container.querySelector('.ui-image-preview-close')).toBeNull();expect(screen.container.querySelector('.ui-image-preview-index')).toBeNull();expect(screen.getByText('1 of 3')).toBeTruthy();expect(screen.getByText('说明1')).toBeTruthy();
});
test('ImagePreview imperative open replaces the session and normalizes active indexes',async()=>{
 const ref=createRef<ImagePreviewRef>(),screen=render(<ImagePreview ref={ref}/>);ref.current!.open({images,startPosition:1,closeable:false});await waitFor(()=>expect(screen.getByText('2 / 3')).toBeTruthy());ref.current!.setActive(-1);await waitFor(()=>expect(screen.getByText('1 / 3')).toBeTruthy());ref.current!.open(['one.jpg']);await waitFor(()=>expect(observed.props!.list).toEqual(['one.jpg']));expect(screen.container.querySelector('.ui-image-preview-index')).toBeNull();ref.current!.close();
});
test('useImagePreview keeps callers isolated and resets per-call options on reopen',async()=>{
 function Example(){const a=useImagePreview(),b=useImagePreview();return <view><text bindtap={()=>a.previewImage({images,startPosition:2,showIndex:false})}>第一次</text><text bindtap={()=>a.previewImage(images)}>重开</text><text bindtap={a.closeImagePreview}>关闭</text><ImagePreview {...a.props}/><ImagePreview {...b.props}/></view>;}
 const screen=render(<Example/>);fireEvent.tap(screen.getByText('第一次'));await waitFor(()=>expect(observed.props!.current).toBe(2));expect(screen.container.querySelector('.ui-image-preview-index')).toBeNull();fireEvent.tap(screen.getByText('关闭'));fireEvent.tap(screen.getByText('重开'));await waitFor(()=>expect(screen.getByText('1 / 3')).toBeTruthy());expect(screen.container.querySelectorAll('.preview-test-swiper')).toHaveLength(1);
});
test('ImagePreview releases the native pager after leave and cancels stale leave work when reopened',async()=>{
 rstest.useFakeTimers();const screen=render(<ImagePreview show images={images} duration={0}/>);await rstest.advanceTimersByTimeAsync(40);expect(screen.container.querySelector('.preview-test-swiper')).toBeTruthy();screen.rerender(<ImagePreview show={false} images={images} duration={0}/>);await rstest.advanceTimersByTimeAsync(40);expect(screen.container.querySelector('.preview-test-swiper')).toBeNull();screen.rerender(<ImagePreview show images={images} duration={0}/>);await rstest.advanceTimersByTimeAsync(40);expect(screen.container.querySelector('.preview-test-swiper')).toBeTruthy();
});

test('ImagePreview custom content and indicators opt into native input and content can close without image-click dismissal', async () => {
 const close=rstest.fn(),indicator=rstest.fn();
 const screen=render(<ImagePreview show images={images} closeOnClick={false}
   onShowChange={close}
   renderIndicator={()=><text bindtap={indicator}>indicator action</text>}
   renderContent={({close})=><text bindtap={close}>content close</text>}/>);
 await waitFor(()=>expect(screen.getByText('content close')).toBeTruthy());
 for(const selector of ['.ui-image-preview-content','.ui-image-preview-custom-indicator'])
   expect(screen.container.querySelector(selector)!.getAttribute('event-through')).toBe('false');
 fireEvent.tap(screen.getByText('indicator action'));
 expect(indicator).toHaveBeenCalledTimes(1);
 expect(close).not.toHaveBeenCalled();
 fireEvent.tap(screen.getByText('content close'));
 expect(close).toHaveBeenCalledWith(false);
});


test('preview resolves scoped safe area to native pixel styles and explicit zero overrides it', () => {
 const tree = (inset?: number) => <ConfigProvider environment={{ statusBarHeight: 54 }} themeVars={{ '--cso-ui-safe-area-top': '32px' }}>
   <ImagePreview show images={images} statusBarHeight={inset} duration={0} />
 </ConfigProvider>;
 const screen = render(tree());
 for (const selector of ['.ui-image-preview-close', '.ui-image-preview-index'])
   expect((screen.container.querySelector(selector) as HTMLElement).style.top).toBe('48px');
 screen.rerender(tree(0));
 for (const selector of ['.ui-image-preview-close', '.ui-image-preview-index'])
   expect((screen.container.querySelector(selector) as HTMLElement).style.top).toBe('16px');
});
