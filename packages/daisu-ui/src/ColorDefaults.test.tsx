import {afterEach,expect,test} from '@rstest/core';
import {cleanup,render} from '@lynx-js/react/testing-library';
import {ConfigProvider} from './ConfigProvider.js';
import {configThemeTokens} from './configTheme.js';
import {resolveThemeColor} from './colorModel.js';
import {colors,NoticeBarRoot} from './primitives/NoticeBar.js';
import {palette,NotifyRoot} from './primitives/Notify.js';
import {designColors} from './designTokens.js';

afterEach(cleanup);
test('compatibility palettes share the current global status and brand roles',()=>{
 for(const [theme,index] of [['light',0],['dark',1]] as const){
  expect(colors.danger[index]).toBe(designColors[theme]['--cso-ui-warning']);
  expect(colors.info[index]).toBe(designColors[theme]['--cso-ui-font-emphasize']);
  expect(palette.primary[index]).toBe(designColors[theme]['--cso-ui-brand']);
  expect(palette.success[index]).toBe(designColors[theme]['--cso-ui-confirm']);
  expect(palette.danger[index]).toBe(designColors[theme]['--cso-ui-warning']);
 }
});
test('feedback foregrounds follow scoped readable roles and floating notifications follow scoped main text',()=>{
 const tree=(theme:'light'|'dark')=><ConfigProvider theme={theme} themeVars={{'--cso-ui-font-primary':'#123456','--cso-ui-info-text':'#654321'}}>
  <NoticeBarRoot type="info" scrollable={false} render={state=><text className="notice-color">{state.foreground}</text>} />
  <NotifyRoot visible duration={0} type="danger" variant="floating" render={state=><text className="floating-color">{state.foreground}</text>} />
 </ConfigProvider>;
 const screen=render(tree('light'));
 for(const theme of ['light','dark'] as const){screen.rerender(tree(theme));expect(screen.getByText('#123456')).toBeTruthy();expect(screen.getByText('#654321')).toBeTruthy();}
 const tokens=configThemeTokens('light');
 expect(resolveThemeColor('var(--cso-ui-button-primary-variant-text)',tokens)).toBe('#f86100ff');
 expect(resolveThemeColor('var(--cso-ui-primary-text)',tokens)).not.toBe('#f86100ff');
});
