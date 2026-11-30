import { afterEach, beforeEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { NumberStepper } from './NumberStepper.js';
import { FormInputRow, FormTextareaRow } from './FormFieldRow.js';
import type { NodesRef } from '@lynx-js/types';
beforeEach(() => {
  const original = lynx.createSelectorQuery.bind(lynx);
  rstest.spyOn(lynx, 'createSelectorQuery').mockImplementation(() => {
    const query = original(), select = query.select.bind(query);
    query.select = selector => selector.startsWith('[react-ref-') ? { invoke: (options: Parameters<NodesRef['invoke']>[0]) => ({ exec() { options.success?.({}); } }) } as unknown as NodesRef : select(selector);
    return query;
  });
});
afterEach(() => { cleanup(); rstest.restoreAllMocks(); });
function type(selector: string, value: string) {
  const target = lynx.createSelectorQuery().select(selector) as unknown as Element;
  fireEvent(target, Object.assign(new Event('bindEvent:input'), { eventName: 'input', eventType: 'bindEvent', detail: { value } }));
}
test('disabled legacy editors block native editing, clearing and blur normalization', () => {
  const change = rstest.fn(), blur = rstest.fn();
  const screen = render(<><NumberStepper disabled value="" onChange={change} onBlur={blur} /><FormInputRow label="输入" value="text" disabled onInput={change} /><FormTextareaRow label="备注" value="text" disabled onInput={change} /></>);
  for (const node of screen.container.querySelectorAll('input,textarea')) expect(node.getAttribute('disabled')).toBe('true');
  expect(screen.container.querySelector('.form-field-clear')).toBeNull();
  type('.number-stepper-input', '42'); type('.form-field-input', 'edited'); type('.form-textarea-input', 'edited');
  fireEvent(lynx.createSelectorQuery().select('.number-stepper-input') as unknown as Element, Object.assign(new Event('bindEvent:blur'), { eventName: 'blur', eventType: 'bindEvent', detail: {} }));
  fireEvent.tap(screen.container.querySelector('.number-stepper-plus')!);
  expect(change).not.toHaveBeenCalled(); expect(blur).not.toHaveBeenCalled();
});
test('legacy string numbers preserve negative drafts and normalize decimal steps using shared number rules', () => {
  const change = rstest.fn();
  const screen = render(<NumberStepper min={-20} max={20} value="1" onChange={change} />);
  type('.number-stepper-input', '-12'); expect(change).toHaveBeenLastCalledWith('-12');
  screen.rerender(<NumberStepper min={-20} max={20} step={1e-3} value="0.001" onChange={change} />);
  fireEvent.tap(screen.container.querySelector('.number-stepper-plus')!);
  expect(change).toHaveBeenLastCalledWith('0.002');
});
