import { expect, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { Switch } from './Switch.js';
import type { SwitchValue } from './Switch.js';
import { useEffect } from '@lynx-js/react';
import { SwitchRoot, useSwitchState } from './primitives/Switch.js';
import type { SwitchRootProps } from './primitives/Switch.js';

// ReactLynx can replay a tap during hydration before passive mount effects.
// A child effect reaches the same controller window without a timed delay.
function ToggleBeforeRootEffect() {
  const state = useSwitchState();
  useEffect(() => { void state.toggle(); }, []);
  return null;
}
function PendingLabel() {
  return <text className="guard-pending">{String(useSwitchState().pending)}</text>;
}

test('Switch accepts a synchronous initial interaction before its mount effect', async () => {
  const values: SwitchValue[] = [];
  try {
    render(<SwitchRoot onChange={({ value }) => values.push(value)}><ToggleBeforeRootEffect /></SwitchRoot>);
    await waitFor(() => expect(values).toEqual([true]));
  } finally { cleanup(); }
});

test('Switch preserves an asynchronous initial guard and its busy state across its mount effect', async () => {
  const values: SwitchValue[] = []; let calls = 0;
  let accept: (value: boolean) => void = () => {};
  const guard = () => { calls++; return new Promise<boolean>(resolve => { accept = resolve; }); };
  try {
    const screen = render(<SwitchRoot beforeChange={guard} onChange={({ value }) => values.push(value)}><ToggleBeforeRootEffect /></SwitchRoot>);
    expect(calls).toBe(1);
    expect(screen.container.querySelector('.ui-loading')).not.toBeNull();
    fireEvent.tap(screen.container.querySelector('view')!);
    expect(calls).toBe(1);
    accept(true);
    await waitFor(() => expect(values).toEqual([true]));
    await waitFor(() => expect(screen.container.querySelector('.ui-loading')).toBeNull());
  } finally { cleanup(); }
});

test('Switch compares custom values strictly, emits the target, and blocks disabled/loading interaction', async () => {
  const values: SwitchValue[] = [];
  try {
    const screen = render(<Switch value={1} activeValue={1} inactiveValue={0} onChange={({ value }) => values.push(value)} />);
    fireEvent.tap(screen.container.querySelector('.ui-switch')!);
    await waitFor(() => expect(values).toEqual([0]));
    screen.rerender(<Switch value="1" activeValue={1} inactiveValue={0} disabled onChange={({ value }) => values.push(value)} />);
    expect(screen.container.querySelector('.ui-switch-active')).toBeNull();
    fireEvent.tap(screen.container.querySelector('.ui-switch')!); expect(values).toEqual([0]);
    screen.rerender(<Switch loading onChange={({ value }) => values.push(value)} />);
    fireEvent.tap(screen.container.querySelector('.ui-switch')!); expect(values).toEqual([0]);
  } finally { cleanup(); }
});

test('Switch guard survives callback identity changes while a dialog is open, deduplicates and ignores stale results', async () => {
  let accept: (value: boolean) => void = () => {}; const values: SwitchValue[] = []; let calls = 0;
  const guard = () => { calls++; return new Promise<boolean>(resolve => { accept = resolve; }); };
  const change = ({ value }: { value: SwitchValue }) => values.push(value);
  try {
    const screen = render(<Switch beforeChange={guard} onChange={change} />);
    fireEvent.tap(screen.container.querySelector('.ui-switch')!); fireEvent.tap(screen.container.querySelector('.ui-switch')!); expect(calls).toBe(1);
    screen.rerender(<Switch beforeChange={() => guard()} onChange={change} />);
    accept(true); await waitFor(() => expect(values).toEqual([true]));
    fireEvent.tap(screen.container.querySelector('.ui-switch')!);
    screen.rerender(<Switch disabled beforeChange={guard} onChange={change} />);
    accept(true); await Promise.resolve(); await Promise.resolve(); expect(values).toEqual([true]);
  } finally { cleanup(); }
});

for (const [name, changed] of Object.entries({
  value: { value: true },
  activeValue: { activeValue: 'yes' },
  inactiveValue: { inactiveValue: 'no' },
  disabled: { disabled: true },
  loading: { loading: true },
} satisfies Record<string, Partial<SwitchRootProps>>)) {
  test(`Switch cancels a pending guard after ${name} changes`, async () => {
    const values: SwitchValue[] = [];
    let accept: (value: boolean) => void = () => {};
    const guard = () => new Promise<boolean>(resolve => { accept = resolve; });
    const tree = (props: Partial<SwitchRootProps> = {}) => <SwitchRoot className="guard-switch" value={false} beforeChange={guard} onChange={({ value }) => values.push(value)} {...props}><PendingLabel /></SwitchRoot>;
    try {
      const screen = render(tree());
      fireEvent.tap(screen.container.querySelector('.guard-switch')!);
      await waitFor(() => expect(screen.container.querySelector('.guard-pending')?.textContent).toBe('true'));
      screen.rerender(tree(changed));
      accept(true);
      await Promise.resolve(); await Promise.resolve();
      expect(values).toEqual([]);
      await waitFor(() => expect(screen.container.querySelector('.guard-pending')?.textContent).toBe('false'));
      // Re-enabling starts a fresh request; the invalidated one did not leave
      // the controller locked or permanently loading.
      screen.rerender(tree());
      fireEvent.tap(screen.container.querySelector('.guard-switch')!);
      accept(true);
      await waitFor(() => expect(values).toEqual([true]));
    } finally { cleanup(); }
  });
}

test('Switch ignores a pending guard after unmount', async () => {
  const values: SwitchValue[] = [];
  let accept: (value: boolean) => void = () => {};
  const guard = () => new Promise<boolean>(resolve => { accept = resolve; });
  try {
    const screen = render(<Switch beforeChange={guard} onChange={({ value }) => values.push(value)} />);
    fireEvent.tap(screen.container.querySelector('.ui-switch')!);
    screen.unmount();
    accept(true);
    await Promise.resolve(); await Promise.resolve();
    expect(values).toEqual([]);
  } finally { cleanup(); }
});
