import { expect, test } from '@rstest/core';
import { createRef } from '@lynx-js/react';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { Popover } from './Popover.js';
import type { PopoverMenuItem, PopoverRef } from './Popover.js';

test('Popover menu returns the original item and index, requests close before selection, and ignores repeated taps', async () => {
  const item = { content: '删除', iconClass: 'delete', payload: { id: 42 } };
  const events: unknown[] = [];
  try {
    const screen = render(<Popover defaultShow mode="menu" content={[{ content: '置顶' }, item]} onShowChange={show => events.push(show)} onMenuClick={event => events.push(event)}><text>目标</text></Popover>);
    await waitFor(() => expect(screen.container.querySelector('.ui-bubble-panel.ui-open')).toBeTruthy());
    const option = screen.container.querySelectorAll('.ui-popover-menu-item')[1]!;
    fireEvent.tap(option, { eventType: 'catchEvent' }); fireEvent.tap(option, { eventType: 'catchEvent' });
    expect(events).toEqual([false, { item, index: 1 }]);
    expect((events[1] as { item: PopoverMenuItem }).item).toBe(item);
  } finally { cleanup(); }
});

test('Popover controlled selection waits for its owner and disabled menu stays inert', async () => {
  const ref = createRef<PopoverRef>(); const requests: boolean[] = []; let count = 0;
  const props = { ref, mode: 'menu' as const, content: [{ content: '选项' }], onShowChange: (show: boolean) => requests.push(show), onMenuClick: () => count++ };
  try {
    const screen = render(<Popover {...props} show />);
    await waitFor(() => expect(screen.container.querySelector('.ui-bubble-panel.ui-open')).toBeTruthy());
    fireEvent.tap(screen.container.querySelector('.ui-popover-menu-item')!, { eventType: 'catchEvent' });
    expect(requests).toEqual([false]); expect(count).toBe(1);
    expect(screen.container.querySelector('.ui-leaving')).toBeNull();
    screen.rerender(<Popover {...props} show disabled />);
    ref.current?.open();
    fireEvent.tap(screen.container.querySelector('.ui-popover-menu-item')!, { eventType: 'catchEvent' });
    expect(requests).toEqual([false]); expect(count).toBe(1);
  } finally { cleanup(); }
});

test('Popover custom content takes precedence over normal text or menu and ref forwards controls', async () => {
  const ref = createRef<PopoverRef>(); const events: string[] = [];
  try {
    const screen = render(<Popover ref={ref} content="默认" contentNode={<text>自定义</text>} onOpen={() => events.push('open')} onClose={() => events.push('close')} />);
    ref.current?.open();
    await waitFor(() => expect(events).toEqual(['open']));
    expect(screen.getByText('自定义')).toBeTruthy(); expect(screen.queryByText('默认')).toBeNull();
    ref.current?.close();
    await waitFor(() => expect(events).toEqual(['open', 'close']));
  } finally { cleanup(); }
});

test('disabled and loading menu items keep the menu open without blocking another item', async () => {
  const items: PopoverMenuItem[] = [
    { content: '正常', payload: { id: 42 } },
    { content: '禁用', iconClass: 'delete', disabled: true },
    { content: '处理中', iconClass: 'check', loading: true },
    { content: '禁用且加载', disabled: true, loading: true },
  ];
  const events: unknown[] = [];
  try {
    const screen = render(<Popover defaultShow duration={0} mode="menu" content={items}
      onShowChange={show => events.push(show)} onMenuClick={event => events.push(event)} />);
    await waitFor(() => expect(screen.container.querySelectorAll('.ui-popover-menu-item')).toHaveLength(4));
    const rows = screen.container.querySelectorAll('.ui-popover-menu-item');
    expect(rows[1]!.className).toContain('ui-disabled');
    expect(rows[2]!.className).toContain('ui-loading');
    expect(rows[2]!.querySelector('.ui-loading-root')).toBeTruthy();
    expect(rows[2]!.querySelector('.ui-icon')).toBeNull();
    expect(rows[2]!.querySelector('.ui-popover-menu-text')!.textContent).toBe('处理中');
    for (const row of [rows[1]!, rows[2]!, rows[3]!, rows[2]!]) fireEvent.tap(row, { eventType: 'catchEvent' });
    expect(events).toEqual([]);
    expect(screen.container.querySelector('.ui-bubble-panel.ui-open')).toBeTruthy();
    fireEvent.tap(rows[0]!, { eventType: 'catchEvent' });
    expect(events).toEqual([false, { item: items[0], index: 0 }]);
    expect((events[1] as { item: PopoverMenuItem }).item).toBe(items[0]);
  } finally { cleanup(); }
});

for (const flag of ['disabled', 'loading'] as const) {
  test(`a menu item becomes selectable when ${flag} is cleared while open`, async () => {
    const events: unknown[] = [];
    const blocked: PopoverMenuItem = { content: '保存', iconClass: 'check', [flag]: true };
    const ready: PopoverMenuItem = { ...blocked, [flag]: false };
    const props = { show: true, mode: 'menu' as const, onShowChange: (show: boolean) => events.push(show), onMenuClick: (event: unknown) => events.push(event) };
    try {
      const screen = render(<Popover {...props} content={[blocked]} />);
      await waitFor(() => expect(screen.container.querySelector('.ui-popover-menu-item')).toBeTruthy());
      fireEvent.tap(screen.container.querySelector('.ui-popover-menu-item')!, { eventType: 'catchEvent' });
      expect(events).toEqual([]);
      screen.rerender(<Popover {...props} content={[ready]} />);
      await waitFor(() => expect(screen.container.querySelector(`.ui-popover-menu-item.ui-${flag}`)).toBeNull());
      expect(screen.container.querySelector('.ui-loading-root')).toBeNull();
      expect(screen.container.querySelector('.ui-popover-menu-icon .ui-icon')).toBeTruthy();
      const row = screen.container.querySelector('.ui-popover-menu-item')!;
      fireEvent.tap(row, { eventType: 'catchEvent' });
      fireEvent.tap(row, { eventType: 'catchEvent' });
      expect(events).toEqual([false, { item: ready, index: 0 }]);
    } finally { cleanup(); }
  });
}
