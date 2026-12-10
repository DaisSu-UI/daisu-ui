import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import type { NodesRef } from '@lynx-js/types';
import { ConfigProvider } from './ConfigProvider.js';
import { RootPortal, RootPortalHost } from './RootPortal.js';
import { createBrowserHapticAdapter, createHapticAdapter, triggerHapticFeedback } from './haptics.js';
import type { HapticAdapter, HapticFeedbackType } from './haptics.js';
import { useHapticFeedback } from './useHapticFeedback.js';
import { Slider } from './Slider.js';
import { PickerView } from './PickerView.js';
import { Switch } from './Switch.js';

afterEach(() => { cleanup(); rstest.restoreAllMocks(); rstest.unstubAllGlobals(); });

test('Switch只在异步校验通过后反馈，拒绝/禁用/回填和关闭触感不执行', async () => {
  const trigger = rstest.fn(() => ({ status: 'triggered' as const })), adapter = { trigger };
  let accept: (value: boolean) => void = () => {};
  const beforeChange = () => new Promise<boolean>(resolve => { accept = resolve; });
  const screen = render(<ConfigProvider hapticAdapter={adapter}><Switch beforeChange={beforeChange} hapticFeedbackType="light" /></ConfigProvider>);
  expect(trigger).not.toHaveBeenCalled();
  fireEvent.tap(screen.container.querySelector('.ui-switch')!);
  fireEvent.tap(screen.container.querySelector('.ui-switch')!);
  expect(trigger).not.toHaveBeenCalled();
  accept(false);
  await waitFor(() => expect(screen.container.querySelector('.ui-switch-active')).toBeNull());
  await Promise.resolve();
  fireEvent.tap(screen.container.querySelector('.ui-switch')!);
  accept(true);
  await waitFor(() => expect(trigger).toHaveBeenCalledExactlyOnceWith('light'));
  screen.rerender(<ConfigProvider hapticAdapter={adapter}><Switch value disabled /></ConfigProvider>);
  fireEvent.tap(screen.container.querySelector('.ui-switch')!);
  screen.rerender(<ConfigProvider hapticAdapter={adapter}><Switch enableHapticFeedback={false} /></ConfigProvider>);
  fireEvent.tap(screen.container.querySelector('.ui-switch')!);
  expect(trigger).toHaveBeenCalledTimes(1);
});

test('未注入、显式禁用和局部关闭均不调用宿主', async () => {
  const adapter: HapticAdapter = { trigger: rstest.fn(() => ({ status: 'triggered' })) };
  expect(await triggerHapticFeedback(undefined)).toEqual({ status: 'unsupported' });
  expect(await triggerHapticFeedback(null)).toEqual({ status: 'disabled' });
  expect(await triggerHapticFeedback(adapter, 'light', { enabled: false })).toEqual({ status: 'disabled' });
  expect(adapter.trigger).not.toHaveBeenCalled();
});

test('四类触感使用现有请求回复桥，严格保留宿主结果，不把true当成功', async () => {
  const call = rstest.fn(async () => ({ status: 'triggered' }));
  const adapter = createHapticAdapter(call);
  for (const type of ['selection', 'light', 'medium', 'heavy'] as const) {
    expect(await triggerHapticFeedback(adapter, type, { minInterval: 0 })).toEqual({ status: 'triggered' });
    expect(call).toHaveBeenLastCalledWith('device.haptic', { type });
  }
  expect(await createHapticAdapter(async () => ({ status: 'disabled' })).trigger('light')).toEqual({ status: 'disabled' });
  expect(await createHapticAdapter(async () => true).trigger('light')).toEqual({ status: 'failed' });
  expect(await createHapticAdapter(async () => { throw Error('旧宿主'); }).trigger('light')).toEqual({ status: 'unsupported' });
});

test('共享适配器的连续调用节流且不补震，异常不能打断交互', async () => {
  let now = 1000;
  rstest.spyOn(Date, 'now').mockImplementation(() => now);
  const trigger = rstest.fn(() => ({ status: 'triggered' as const }));
  const adapter = { trigger };
  expect((await triggerHapticFeedback(adapter)).status).toBe('triggered');
  expect((await triggerHapticFeedback(adapter, 'heavy')).status).toBe('throttled');
  now += 80;
  expect((await triggerHapticFeedback(adapter, 'medium')).status).toBe('triggered');
  expect(trigger).toHaveBeenCalledTimes(2);
  expect((await triggerHapticFeedback({ trigger: () => { throw Error('平台失败'); } })).status).toBe('failed');
  expect((await triggerHapticFeedback(adapter, 'invalid' as HapticFeedbackType)).status).toBe('failed');
});

test('浏览器能力按调用时检测，缺失、拒绝和异常静默降级', async () => {
  const adapter = createBrowserHapticAdapter();
  rstest.stubGlobal('navigator', {});
  expect(await adapter.trigger('light')).toEqual({ status: 'unsupported' });
  const vibrate = rstest.fn(() => true);
  rstest.stubGlobal('navigator', { vibrate });
  expect(await adapter.trigger('selection')).toEqual({ status: 'triggered' });
  expect(vibrate).toHaveBeenCalledWith(10);
  vibrate.mockReturnValue(false);
  expect(await adapter.trigger('heavy')).toEqual({ status: 'unsupported' });
  vibrate.mockImplementation(() => { throw Error('denied'); });
  expect(await adapter.trigger('light')).toEqual({ status: 'failed' });
});

test('嵌套和RootPortal继承适配器，null禁用，动态替换生效，渲染不触发', async () => {
  const calls = new Map<string, ReturnType<typeof useHapticFeedback>>();
  function Capture({ name }: { name: string }) {
    calls.set(name, useHapticFeedback({ minInterval: 0 }));
    return <text>{name}</text>;
  }
  const first = { trigger: rstest.fn(() => ({ status: 'triggered' as const })) };
  const second = { trigger: rstest.fn(() => ({ status: 'disabled' as const })) };
  const tree = (adapter: HapticAdapter, enabled = true) => <ConfigProvider hapticAdapter={adapter} hapticFeedback={{ enabled }}><RootPortalHost>
    <ConfigProvider hapticFeedback={{ enabled: true }}><Capture name="nested" /><RootPortal><Capture name="portal" /></RootPortal></ConfigProvider>
    <ConfigProvider hapticAdapter={null}><Capture name="disabled" /></ConfigProvider>
  </RootPortalHost></ConfigProvider>;
  const screen = render(tree(first));
  await waitFor(() => expect(calls.has('portal')).toBe(true));
  expect(first.trigger).not.toHaveBeenCalled();
  expect((await calls.get('nested')!('light')).status).toBe('triggered');
  expect((await calls.get('portal')!('medium')).status).toBe('triggered');
  expect((await calls.get('disabled')!()).status).toBe('disabled');
  expect(first.trigger).toHaveBeenCalledTimes(2);
  screen.rerender(tree(second));
  await waitFor(() => expect(calls.get('nested')).toBeTruthy());
  expect((await calls.get('nested')!('heavy')).status).toBe('disabled');
  expect(second.trigger).toHaveBeenCalledWith('heavy');
  screen.rerender(tree(first, false));
  expect((await calls.get('nested')!('heavy')).status).toBe('disabled');
  expect((await calls.get('portal')!('heavy')).status).toBe('disabled');
  expect(first.trigger).toHaveBeenCalledTimes(2);
});

test('Slider只在用户改变有效刻度时反馈，可独立关闭并配置反馈类型', () => {
  const trigger = rstest.fn(() => ({ status: 'triggered' as const }));
  const adapter = { trigger };
  const view = (enabled = true, disabled = false, value = 0) => <ConfigProvider hapticAdapter={adapter} hapticFeedback={{ minInterval: 0 }}>
    <Slider value={value} max={10} step={10} disabled={disabled} enableHapticFeedback={enabled} hapticFeedbackType="light" />
  </ConfigProvider>;
  const screen = render(view());
  const adjust = () => fireEvent(screen.container.querySelector('.ui-slider-thumb')!, Object.assign(new Event('bindEvent:accessibilityaction'), { eventName: 'accessibilityaction', eventType: 'bindEvent', detail: { name: 'increment' } }));
  expect(trigger).not.toHaveBeenCalled();
  adjust();
  expect(trigger).toHaveBeenCalledExactlyOnceWith('light');
  screen.rerender(view(true, false, 10));
  adjust();
  expect(trigger).toHaveBeenCalledTimes(1);
  screen.rerender(view(false));
  adjust();
  screen.rerender(view(true, true));
  adjust();
  expect(trigger).toHaveBeenCalledTimes(1);
});

test('PickerView有效选项变化反馈一次，回填/重复选择/禁用/关闭反馈不震动', () => {
  const original = lynx.createSelectorQuery.bind(lynx);
  rstest.spyOn(lynx, 'createSelectorQuery').mockImplementation(() => {
    const query = original(), select = query.select.bind(query);
    query.select = selector => selector.startsWith('[react-ref-') ? { invoke: () => ({ exec() {} }) } as unknown as NodesRef : select(selector);
    return query;
  });
  const trigger = rstest.fn(() => ({ status: 'triggered' as const })), adapter = { trigger };
  const columns = ['a', 'b'];
  const view = (enabled = true, disabled = false, value = ['a']) => <ConfigProvider hapticAdapter={adapter} hapticFeedback={{ minInterval: 0 }}>
    <PickerView columns={columns} value={value} disabled={disabled} enableHapticFeedback={enabled} hapticFeedbackType="medium" />
  </ConfigProvider>;
  const screen = render(view());
  expect(trigger).not.toHaveBeenCalled();
  fireEvent.tap(screen.container.querySelectorAll('.ui-picker-option')[1]!);
  expect(trigger).toHaveBeenCalledExactlyOnceWith('medium');
  screen.rerender(view(true, false, ['b']));
  fireEvent.tap(screen.container.querySelectorAll('.ui-picker-option')[1]!);
  expect(trigger).toHaveBeenCalledTimes(1);
  screen.rerender(view(false));
  fireEvent.tap(screen.container.querySelectorAll('.ui-picker-option')[1]!);
  screen.rerender(view(true, true));
  fireEvent.tap(screen.container.querySelectorAll('.ui-picker-option')[1]!);
  expect(trigger).toHaveBeenCalledTimes(1);
});
