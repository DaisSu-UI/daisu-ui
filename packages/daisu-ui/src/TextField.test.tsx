import { expect, rstest, test } from '@rstest/core';
import { useState } from '@lynx-js/react';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import type { NodesRef } from '@lynx-js/types';
import { Input } from './Input.js';
import { Textarea } from './Textarea.js';
import { InputNumber } from './InputNumber.js';
import { ConfigProvider } from './ConfigProvider.js';

function nativeEditor() {
  let value = '';
  const writes: string[] = [];
  const reads: string[] = [];
  const query = lynx.createSelectorQuery.bind(lynx);
  const mock = rstest.spyOn(lynx, 'createSelectorQuery').mockImplementation(() => {
    const result = query(), select = result.select.bind(result);
    result.select = selector => selector.startsWith('[react-ref-') ? {
      invoke: (options: Parameters<NodesRef['invoke']>[0]) => ({ exec() {
        if (options.method === 'setValue') { value = (options.params as { value: string }).value; writes.push(value); }
        if (options.method === 'getValue') { reads.push(value); options.success?.({ value }); }
      } }),
    } as unknown as NodesRef : select(selector);
    return result;
  });
  const emit = (name: string, detail: unknown) => {
    fireEvent(lynx.createSelectorQuery().select('.ui-textfield-native') as unknown as Element,
      Object.assign(new Event(`bindEvent:${name}`), { eventName: name, eventType: 'bindEvent', detail }));
  };
  const input = (next: string, isComposing = false) => {
    value = next;
    emit('input', { value: next, isComposing });
  };
  // Native mount value is applied before mount effects without a setValue call.
  const mount = (container: ParentNode) => { value = container.querySelector('.ui-textfield-native')?.getAttribute('value') ?? ''; };
  const typeAhead = (next: string) => { value = next; };
  return { mock, emit, input, reads, writes, mount, typeAhead, value: () => value };
}

test('Input preserves the full placeholder and reuses its editor when the value changes', () => {
  const placeholder = '请输入合作客户，多个用逗号分隔';
  const native = nativeEditor();
  try {
    const screen = render(<Input placeholder={placeholder} value="" alignRight />);
    const editor = screen.container.querySelector('.ui-textfield-native');
    expect(editor?.getAttribute('placeholder')).toBe(placeholder);
    expect(screen.container.querySelector('.ui-textfield-placeholder')?.textContent).toBe(placeholder);
    screen.rerender(<Input placeholder={placeholder} value="示例客户" alignRight />);
    expect(screen.container.querySelector('.ui-textfield-native')).toBe(editor);
    expect(screen.container.querySelector('.ui-textfield-placeholder')).toBeNull();
    screen.rerender(<Input placeholder={placeholder} value="" alignRight />);
    expect(screen.container.querySelector('.ui-textfield-placeholder')?.textContent).toBe(placeholder);
  } finally { cleanup(); native.mock.mockRestore(); }
});

for (const [name, Editor] of [['Input', Input], ['Textarea', Textarea], ['InputNumber', InputNumber]] as const) {
  test(`${name} delegates focus and keyboard geometry to its scroll scope while preserving native editing`, () => {
    const native = nativeEditor(), onFocus = rstest.fn(), onBlur = rstest.fn(), onInput = rstest.fn(), onKeyboardHeightChange = rstest.fn();
    try {
      const screen = render(<ConfigProvider keyboardAvoidance={{ onFocus, onBlur, onInput, onKeyboardHeightChange }}><ConfigProvider><Editor defaultValue="1" avoidKeyboard /></ConfigProvider></ConfigProvider>);
      const editor = screen.container.querySelector('.ui-textfield-native')!;
      expect(editor.getAttribute('avoid-keyboard')).toBe('false');
      expect(editor.getAttribute('set-soft-input-mode')).toBe('nothing');
      expect(editor.getAttribute('confirm-type')).toBe(name === 'Textarea' ? null : 'done');
      const emit = (name: string, detail: unknown) => fireEvent(lynx.createSelectorQuery().select('.ui-textfield-native') as unknown as Element,
        Object.assign(new Event(`bindEvent:${name}`), { eventName: name, eventType: 'bindEvent', detail }));
      emit('focus', { value: '1' }); expect(onFocus).toHaveBeenCalledTimes(1);
      emit('keyboardheightchange', { height: 300 }); expect(onKeyboardHeightChange).toHaveBeenLastCalledWith({ height: 300 });
      native.input('2'); expect(onInput).toHaveBeenCalledTimes(1);
      emit('blur', { value: '2' }); expect(onBlur).toHaveBeenCalledTimes(1);
    } finally { cleanup(); native.mock.mockRestore(); }
  });
}

for (const [name, Editor] of [['Input', Input], ['Textarea', Textarea]] as const) {
  test(`${name} does not write a stale controlled value over a native edit awaiting delivery`, async () => {
    const native = nativeEditor(), changes: string[] = [];
    const editor = (value: string) => <Editor value={value} onChange={next => changes.push(next)} />;
    try {
      const screen = render(editor('a'));
      native.mount(screen.container);
      native.emit('focus', { value: 'a' });
      native.typeAhead('abc');
      screen.rerender(editor('ab'));
      await waitFor(() => expect(native.reads).toEqual(['abc']));
      expect(native.value()).toBe('abc');
      native.input('abc');
      screen.rerender(editor('abc'));
      expect(changes).toEqual(['abc']);
      expect(native.writes).toEqual([]);

      screen.rerender(editor('reset'));
      await waitFor(() => expect(native.value()).toBe('reset'));
    } finally { cleanup(); native.mock.mockRestore(); }
  });

  test(`${name} restores repeated rejected edits and clears, including an initially empty draft`, async () => {
    const native = nativeEditor(), changes: string[] = [];
    try {
      const screen = render(<Editor value="保留" clearable maxlength={20} showWordLimit onChange={value => changes.push(value)} />);
      native.mount(screen.container);
      await waitFor(() => expect(native.value()).toBe('保留'));
      for (let i = 0; i < 2; i++) {
        fireEvent.tap(screen.container.querySelector('.ui-textfield-clear')!, { eventType: 'catchEvent' });
        await waitFor(() => expect(native.value()).toBe('保留'));
      }
      for (let i = 0; i < 2; i++) { native.input('拒绝'); await waitFor(() => expect(native.value()).toBe('保留')); }
      expect(changes).toEqual(['', '', '拒绝', '拒绝']);
      expect(screen.container.querySelector('.ui-textfield-count')?.textContent).toBe('2/20');
    } finally { cleanup(); native.mock.mockRestore(); }
  });

  test(`${name} accepts controlled edits, buffers IME, and reflects external resets without extra change events`, async () => {
    const native = nativeEditor(), changes: string[] = [];
    function Controlled({ reset }: { reset: boolean }) {
      const [value, setValue] = useState<string | number>(0);
      return <Editor value={reset ? '' : value} clearable onChange={next => { changes.push(next); setValue(next); }} />;
    }
    try {
      const screen = render(<Controlled reset={false} />);
      native.mount(screen.container);
      await waitFor(() => expect(native.value()).toBe('0'));
      native.input('中', true); expect(changes).toEqual([]);
      native.input('中文'); await waitFor(() => expect(changes).toEqual(['中文']));
      expect(native.value()).toBe('中文');
      fireEvent.tap(screen.container.querySelector('.ui-textfield-clear')!, { eventType: 'catchEvent' });
      await waitFor(() => expect(native.value()).toBe(''));
      native.input('新值'); await waitFor(() => expect(changes).toEqual(['中文', '', '新值']));
      screen.rerender(<Controlled reset />);
      await waitFor(() => expect(native.value()).toBe(''));
      expect(changes).toEqual(['中文', '', '新值']);
    } finally { cleanup(); native.mock.mockRestore(); }
  });

  test(`${name} disabled and readonly editors block changes and clear controls`, () => {
    const native = nativeEditor(), change = rstest.fn();
    try {
      const screen = render(<Editor defaultValue="初始" disabled clearable onChange={change} />);
      expect(screen.container.querySelector('.ui-textfield-native')?.getAttribute('disabled')).toBe('true');
      native.input('修改'); expect(change).not.toHaveBeenCalled(); expect(screen.container.querySelector('.ui-textfield-clear')).toBeNull();
      screen.rerender(<Editor value="只读" readonly clearable onChange={change} />);
      expect(screen.container.querySelector('.ui-textfield-native')?.getAttribute('readonly')).toBe('true');
      native.input('修改'); expect(change).not.toHaveBeenCalled(); expect(screen.container.querySelector('.ui-textfield-clear')).toBeNull();
    } finally { cleanup(); native.mock.mockRestore(); }
  });
}
