import { expect, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { Dialog } from './Dialog.js';
import type { DialogResult } from './Dialog.js';
import { useDialog } from './useDialog.js';
import { useEffect } from '@lynx-js/react';
import { DialogRoot, useDialogState } from './primitives/Dialog.js';

for (const multiline of [false, true]) {
  test(`Dialog ${multiline ? 'textarea' : 'input'} uses a valid native length limit without replaying typed values`, async () => {
    const results: DialogResult[] = [];
    try {
      const screen = render(<Dialog show type="prompt" inputProps={{ multiline }} onResult={result => results.push(result)} />);
      await waitFor(() => expect(screen.container.querySelector('.ui-dialog-input')).toBeTruthy());
      const editor = screen.container.querySelector('.ui-dialog-input')!;
      expect(Number(editor.getAttribute('maxlength'))).toBeGreaterThan(0);
      expect(editor.getAttribute('avoid-keyboard')).toBe('true');
      const target = lynx.createSelectorQuery().select('.ui-dialog-input') as unknown as Element;
      fireEvent(target, Object.assign(new Event('bindEvent:input'), { eventName: 'input', eventType: 'bindEvent', detail: { value: '原生输入' } }));
      expect(editor.getAttribute('value')).toBe('');
      fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
      await waitFor(() => expect(results[0]?.value).toBe('原生输入'));
    } finally { cleanup(); }
  });
}

test('Dialog prompt rejects invalid input and confirms valid values without global-regexp state leaking', async () => {
  const results: DialogResult[] = [];
  const pattern = /^\d+$/g;
  try {
    const screen = render(<Dialog show type="prompt" inputValue="bad" inputPattern={pattern} inputError="请输入数字" onResult={r => results.push(r)} />);
    await waitFor(() => expect(screen.container.querySelectorAll('.ui-dialog-action')).toHaveLength(2));
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    expect(screen.getByText('请输入数字')).toBeTruthy(); expect(results).toEqual([]);
    screen.rerender(<Dialog show type="prompt" inputValue="123" inputPattern={pattern} onResult={r => results.push(r)} />);
    await waitFor(() => expect(screen.queryByText('请输入数字')).toBeNull());
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    await waitFor(() => expect(results[0]?.value).toBe('123'));
    expect(pattern.lastIndex).toBe(0);
  } finally { cleanup(); }
});

test('Dialog async confirmation ignores duplicate taps and invalidates completion after closing', async () => {
  let accept: (value: boolean) => void = () => {}; let calls = 0; const results: DialogResult[] = [];
  const beforeConfirm = () => { calls++; return new Promise<boolean>(resolve => { accept = resolve; }); };
  const props = { beforeConfirm, onResult: (r: DialogResult) => results.push(r) };
  try {
    const screen = render(<Dialog {...props} show type="confirm" />);
    await waitFor(() => expect(screen.container.querySelectorAll('.ui-button')).toHaveLength(2));
    const button = screen.container.querySelectorAll('.ui-button')[1]!;
    fireEvent.tap(button); fireEvent.tap(button); expect(calls).toBe(1);
    screen.rerender(<Dialog {...props} show={false} type="confirm" />);
    accept(true); await Promise.resolve(); await Promise.resolve(); expect(results).toEqual([]);
    screen.rerender(<Dialog {...props} requestKey={2} show type="confirm" />);
    fireEvent.tap(screen.container.querySelectorAll('.ui-button')[1]!); expect(calls).toBe(2);
    accept(true); await waitFor(() => expect(results).toHaveLength(1));
  } finally { cleanup(); }
});

test('useDialog binds an explicit instance, resolves confirm and rejects cancellation', async () => {
  let result: Promise<DialogResult> | undefined;
  function Demo() { const dialog = useDialog(); return <><view className="open" bindtap={() => { result = dialog.confirm({ title: '确认' }); }} /><Dialog {...dialog.props} /></>; }
  try {
    const screen = render(<Demo />);
    fireEvent.tap(screen.container.querySelector('.open')!);
    await waitFor(() => expect(screen.getByText('确认')).toBeTruthy());
    fireEvent.tap(screen.container.querySelectorAll('.ui-button')[1]!);
    expect((await result)?.action).toBe('confirm');
    fireEvent.tap(screen.container.querySelector('.open')!);
    await waitFor(() => expect(screen.container.querySelector('.ui-dialog.ui-open')).toBeTruthy());
    fireEvent.tap(screen.container.querySelector('.ui-button')!);
    try { await result; throw new Error('expected cancellation'); } catch (error) { expect((error as DialogResult).action).toBe('cancel'); }
  } finally { cleanup(); }
});

const typePrompt = (value: string) => {
  const target = lynx.createSelectorQuery().select('.ui-dialog-input') as unknown as Element;
  fireEvent(target, Object.assign(new Event('bindEvent:input'), { eventName: 'input', eventType: 'bindEvent', detail: { value } }));
};

test('Dialog preserves the editor and its draft when inline validation callbacks are recreated', async () => {
  const results: DialogResult[] = [];
  const draw = () => <Dialog show type="prompt" inputValue="initial" beforeConfirm={() => true} inputValidate={() => true} onResult={result => results.push(result)} />;
  try {
    const screen = render(draw());
    await waitFor(() => expect(screen.container.querySelector('.ui-dialog-input')).toBeTruthy());
    const editor = screen.container.querySelector('.ui-dialog-input');
    typePrompt('edited');
    screen.rerender(draw());
    expect(screen.container.querySelector('.ui-dialog-input')).toBe(editor);
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    await waitFor(() => expect(results[0]?.value).toBe('edited'));
  } finally { cleanup(); }
});

test('Dialog edits cancel pending approval and only a new confirmation can submit the new draft', async () => {
  const approvals: ((value: boolean) => void)[] = [], submitted: string[] = [], results: DialogResult[] = [];
  const beforeConfirm = (value: string) => { submitted.push(value); return new Promise<boolean>(resolve => approvals.push(resolve)); };
  try {
    const screen = render(<Dialog show type="prompt" inputValue="old" beforeConfirm={beforeConfirm} onResult={result => results.push(result)} />);
    await waitFor(() => expect(screen.container.querySelector('.ui-dialog-input')).toBeTruthy());
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    typePrompt('new');
    approvals[0]!(true);
    await Promise.resolve(); await Promise.resolve();
    expect(results).toEqual([]);
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    approvals[1]!(true);
    await waitFor(() => expect(results[0]?.value).toBe('new'));
    expect(submitted).toEqual(['old', 'new']);
  } finally { cleanup(); }
});

test('Dialog invalidates pending approval when validators change without losing the draft', async () => {
  let approve!: (value: boolean) => void;
  const results: DialogResult[] = [];
  const draw = (beforeConfirm: () => boolean | Promise<boolean>) => <Dialog show type="prompt" inputValue="initial" beforeConfirm={beforeConfirm} onResult={result => results.push(result)} />;
  try {
    const screen = render(draw(() => new Promise(resolve => { approve = resolve; })));
    await waitFor(() => expect(screen.container.querySelector('.ui-dialog-input')).toBeTruthy());
    typePrompt('draft');
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    screen.rerender(draw(() => true));
    approve(true); await Promise.resolve(); await Promise.resolve();
    expect(results).toEqual([]);
    fireEvent.tap(screen.container.querySelectorAll('.ui-dialog-action .ui-button')[1]!);
    await waitFor(() => expect(results[0]?.value).toBe('draft'));
  } finally { cleanup(); }
});


function ConfirmBeforeDialogRootEffect() {
  const state = useDialogState();
  useEffect(() => { void state.confirm(); }, []);
  return <view className="initial-dialog-confirm" bindtap={() => { void state.confirm(); }} />;
}

test('Dialog accepts a synchronous confirmation before its initial passive effects', async () => {
  const results: DialogResult[] = [];
  try {
    render(<DialogRoot show inputValue="initial" onResult={result => results.push(result)}><ConfirmBeforeDialogRootEffect /></DialogRoot>);
    await waitFor(() => expect(results).toEqual([{ action: 'confirm', value: 'initial' }]));
  } finally { cleanup(); }
});

test('Dialog preserves an initial pending confirmation and duplicate protection across mount effects', async () => {
  const results: DialogResult[] = []; let calls = 0;
  let accept: (value: boolean) => void = () => {};
  const beforeConfirm = () => { calls++; return new Promise<boolean>(resolve => { accept = resolve; }); };
  try {
    const screen = render(<DialogRoot show beforeConfirm={beforeConfirm} onResult={result => results.push(result)}><ConfirmBeforeDialogRootEffect /></DialogRoot>);
    expect(calls).toBe(1);
    fireEvent.tap(screen.container.querySelector('.initial-dialog-confirm')!);
    expect(calls).toBe(1);
    accept(true);
    await waitFor(() => expect(results).toEqual([{ action: 'confirm', value: '' }]));
  } finally { cleanup(); }
});
