import { afterEach, expect, test, beforeEach, rstest } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { ConfigProvider } from './ConfigProvider.js';
import { Navbar, NavbarCapsule } from './Navbar.js';
import { Popup } from './Popup.js';
import { Dialog } from './Dialog.js';
import { SelectPicker } from './SelectPicker.js';

beforeEach(()=>{const bootstrap=render(<view id="icons-measure"/>);const ref=lynx.createSelectorQuery().select('#icons-measure');rstest.spyOn(Object.getPrototypeOf(ref),'invoke').mockImplementation((options:unknown)=>({exec:()=>{(options as {fail?:()=>void}).fail?.();}}));bootstrap.unmount();});
afterEach(()=>{cleanup();rstest.restoreAllMocks();});
const markup=(node:Element|null)=>node?.getAttribute('content')??'';
test.each(['light','dark'] as const)('%s主题的返回及关闭图标共用二级图标色',theme=>{
 const screen=render(<ConfigProvider theme={theme} motion={{enabled:false}}>
  <Navbar backButtonEffect="default" title="导航" onBack={()=>{}}/><Navbar variant="standard" leftArrow title="标准导航" backButtonEffect="default"/>
  <NavbarCapsule onBack={()=>{}} onBackHome={()=>{}}/>
  <Popup show closable title="普通弹窗"><text>内容</text></Popup><Dialog show showClose title="对话框"/>
  <SelectPicker visible title="字典" type="radio" columns={[{value:'1',label:'选项'}]}/>
 </ConfigProvider>);
 const color=theme==='light'?'#00000099':'#ffffff99';
 for(const selector of ['.nav-back-circle svg','.ui-navbar-left svg','.ui-navbar-capsule svg'])expect(markup(screen.container.querySelector(selector))).toContain(color);
 const closes=screen.container.querySelectorAll('.ui-popup-close svg,.ui-action-sheet-close svg');expect(closes.length).toBeGreaterThanOrEqual(3);
 for(const icon of closes)expect(markup(icon)).toContain(color);
});
test('关闭显式配色及返回主题覆盖优先，保持原公开能力',()=>{
 const screen=render(<ConfigProvider motion={{enabled:false}} themeVars={{'--cso-ui-layer-close-color':'#123456','--cso-ui-navbar-back-icon-color':'#345678'}}>
  <Navbar backButtonEffect="default" title="导航"/><Popup show closable title="主题关闭"/><Popup show closable closeIconColor="#654321" title="显式关闭"/>
 </ConfigProvider>);
 expect(markup(screen.container.querySelector('.nav-back-circle svg'))).toContain('#345678');
 const closes=screen.container.querySelectorAll('.ui-popup-close svg,.ui-action-sheet-close svg');expect(markup(closes[0]!)).toContain('#123456');expect(markup(closes[1]!)).toContain('#654321');
});
