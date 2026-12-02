import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { Card } from './Card.js';
import { Button } from './Button.js';
import { ConfigProvider } from './ConfigProvider.js';
afterEach(cleanup);
test('Card preserves business defaults and exposes standard/rectangle without losing description and footer',()=>{
 const screen=render(<Card title="标题" description="说明" footer={<text>操作</text>}><text>内容</text></Card>);expect(screen.container.querySelector('.ui-card-business')).toBeTruthy();expect(screen.getByText('说明')).toBeTruthy();expect(screen.container.querySelector('.ui-card-content-line')).toBeNull();
 screen.rerender(<Card variant="standard" title="标题" description="说明"/>);expect(screen.container.querySelector('.ui-card-standard')).toBeTruthy();expect(screen.container.querySelector('.ui-card-body')).toBeTruthy();expect(screen.container.querySelector('.ui-card-footer')).toBeNull();
 screen.rerender(<Card type="rectangle" title="标题"/>);expect(screen.container.querySelector('.ui-card-rectangle')).toBeTruthy();expect(screen.container.querySelector('.ui-card-content-line')).toBeTruthy();
});
test('Card complex slots keep interactions and falsy numeric content is rendered, section classes are forwarded',()=>{
 const click=rstest.fn(),screen=render(<Card variant="standard" title={<view bindtap={click}><text>自定义标题</text></view>} footer={0} customTitleClass="title-extra" customContentClass="body-extra" customFooterClass="footer-extra">{0}</Card>);fireEvent.tap(screen.getByText('自定义标题').parentElement!);expect(click).toHaveBeenCalledTimes(1);expect(screen.container.querySelectorAll('text').length).toBe(3);expect(screen.container.querySelector('.title-extra')).toBeTruthy();expect(screen.container.querySelector('.body-extra')).toBeTruthy();expect(screen.container.querySelector('.footer-extra')).toBeTruthy();
 screen.rerender(<Card title={false} footer={false}/>);expect(screen.container.querySelector('.ui-card-header')).toBeNull();expect(screen.container.querySelector('.ui-card-footer')).toBeNull();
});

test('Card press feedback preserves footer commands and does not create a card tap action', () => {
  const command = rstest.fn(), ancestor = rstest.fn();
  const screen = render(<view bindtap={ancestor}><Card pressable title="标题" footer={<Button label="操作" onTap={command} />}><text>内容</text></Card></view>);
  expect(screen.container.querySelector('.ui-card-pressable')).toBeTruthy();
  fireEvent.tap(screen.container.querySelector('.ui-button')!, { bubbles: true });
  expect(command).toHaveBeenCalledTimes(1);
  expect(ancestor).toHaveBeenCalledTimes(1);
  fireEvent.tap(screen.container.querySelector('.ui-card')!, { bubbles: true });
  expect(command).toHaveBeenCalledTimes(1);
  expect(ancestor).toHaveBeenCalledTimes(2);
});

test('static cards and globally disabled motion preserve authored transforms and opacity', async () => {
  const screen = render(<Card style={{ transform: 'rotate(5deg)', opacity: 0.6 }}><text>静态内容</text></Card>, { enableMainThread: true, enableBackgroundThread: true });
  await waitFor(() => {
    const card = screen.container.querySelector('.ui-card') as HTMLElement;
    expect(card.style.transform).toBe('rotate(5deg)');
    expect(card.style.opacity).toBe('0.6');
  });
  globalThis.lynxTestingEnv.switchToBackgroundThread();
  screen.rerender(<ConfigProvider motion={{ enabled: false }}><Card pressable style={{ transform: 'rotate(5deg)', opacity: 0.6 }}><text>禁用动效</text></Card></ConfigProvider>);
  await waitFor(() => {
    const card = screen.container.querySelector('.ui-card') as HTMLElement;
    expect(card.style.transform).toBe('rotate(5deg)');
    expect(card.style.opacity).toBe('0.6');
  });
});
