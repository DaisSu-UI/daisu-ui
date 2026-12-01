import { afterEach, expect, test } from '@rstest/core';
import { createRef } from '@lynx-js/react';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { RadioGroupRoot, RadioRoot, RadioGroupFrame, CheckboxGroupRoot, CheckboxRoot, CheckboxGroupFrame, FormRoot, FormItemRoot, FormFrame, FormItemFrame, FormItemError, TextFieldRoot, TextFieldInput } from './primitives.js';
import type { FormRef } from './Form.js';

afterEach(cleanup);

test('custom radio and checkbox compositions share group state without themed components', () => {
  const radio: unknown[] = [], checkbox: unknown[] = [];
  const screen = render(<>
    <RadioGroupRoot defaultValue="a" onChange={value => radio.push(value)} render={() => <RadioGroupFrame>
      {['a', 'b'].map(value => <RadioRoot key={value} value={value} render={state => <view className={`custom-radio ${state.checked ? 'selected' : ''}`} bindtap={state.tap}><text>{value}</text></view>} />)}
    </RadioGroupFrame>} />
    <CheckboxGroupRoot defaultValue={[]} onChange={event => checkbox.push(event.value)} render={() => <CheckboxGroupFrame>
      <CheckboxRoot name="x" render={state => <view className={`custom-checkbox ${state.checked ? 'selected' : ''}`} bindtap={state.toggle}><text>x</text></view>} />
    </CheckboxGroupFrame>} />
  </>);
  fireEvent.tap(screen.container.querySelectorAll('.custom-radio')[1]!);
  expect(radio).toEqual(['b']);
  expect(screen.container.querySelector('.custom-radio.selected')?.textContent).toBe('b');
  fireEvent.tap(screen.container.querySelector('.custom-checkbox')!);
  expect(checkbox).toEqual([['x']]);
  expect(screen.container.querySelector('.ui-choice')).toBeNull();
});

test('headless forms register fields, report validation and disable the shared native editor', async () => {
  const form = createRef<FormRef>();
  const tree = (disabled: boolean) => <FormRoot ref={form} model={{ name: '' }} disabled={disabled} schema={{ validate: () => [{ path: ['name'], message: 'Required' }] }} render={({ children }) => <FormFrame>{children}</FormFrame>}>
    <FormItemRoot prop="name" render={({ error }) => <FormItemFrame>
      <TextFieldRoot render={({ common }) => <TextFieldInput {...common} />} />
      {error ? <FormItemError>{error}</FormItemError> : null}
    </FormItemFrame>} />
  </FormRoot>;
  const screen = render(tree(false));
  expect((await form.current!.validate()).valid).toBe(false);
  await waitFor(() => expect(screen.getByText('Required')).toBeTruthy());
  screen.rerender(tree(true));
  expect(screen.container.querySelector('input')?.getAttribute('disabled')).toBe('true');
  expect(screen.container.querySelector('.ui-form')).toBeNull();
  expect(screen.container.querySelector('.ui-textfield')).toBeNull();
});
