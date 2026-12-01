import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { Fab } from './Fab.js';
import { Button } from './Button.js';

afterEach(() => { cleanup(); rstest.useRealTimers(); });

function measure(container: Element, width = 60, height = 60) {
  fireEvent.layoutchange(container.querySelector('.ui-fab-viewport')!, { detail: { width: 390, height: 0 } });
  fireEvent.layoutchange(container.querySelector('.ui-fab-viewport-vertical')!, { detail: { width: 0, height: 844 } });
  fireEvent.layoutchange(container.querySelector('.ui-fab-trigger-measure')!, { detail: { width, height } });
}

test('Fab anchors all four menu directions to the measured trigger after opening', () => {
  rstest.useFakeTimers();
  const screen = render(<Fab position="left-bottom"><Button label="操作" /></Fab>);
  const root = screen.container.querySelector('.ui-fab')!;
  expect(root.getAttribute('style')).toContain('visibility: hidden');
  measure(screen.container);
  fireEvent.tap(screen.container.querySelector('.ui-fab-trigger')!);
  expect(root.getAttribute('style')).toContain('width: 60px');
  expect(root.getAttribute('style')).toContain('height: 60px');
  expect(root.getAttribute('style')).toContain('top: 768px');
  expect(root.getAttribute('style')).toContain('visibility: visible');
  for (const [direction, left, top, right, bottom, width, height] of [
    ['top', '0px', 'auto', 'auto', '60px', '60px', 'max-content'],
    ['bottom', '0px', '60px', 'auto', 'auto', '60px', 'max-content'],
    ['left', 'auto', '0px', '60px', 'auto', 'max-content', '60px'],
    ['right', '60px', '0px', 'auto', 'auto', 'max-content', '60px'],
  ] as const) {
    screen.rerender(<Fab position="left-bottom" direction={direction}><Button label="操作" /></Fab>);
    const menu = screen.container.querySelector('.ui-fab-actions')!;
    expect(menu.className).toContain(`ui-fab-actions-${direction}`);
    for (const [key, value] of Object.entries({ left, top, right, bottom, width, height })) expect(menu.getAttribute('style')).toContain(`${key}: ${value}`);
  }
});

test('Fab measures a custom trigger without letting descendant layouts resize its anchor', () => {
  const screen = render(<Fab position="right-bottom" direction="left" trigger={<Button label="分享给朋友" />}><Button label="操作" /></Fab>);
  measure(screen.container, 160, 44);
  const root = screen.container.querySelector('.ui-fab')!;
  expect(root.getAttribute('style')).toContain('left: 214px');
  expect(root.getAttribute('style')).toContain('top: 784px');
  expect(root.getAttribute('style')).toContain('width: 160px');
  expect(screen.container.querySelector('.ui-fab-actions')!.getAttribute('style')).toContain('right: 160px');
  fireEvent.layoutchange(screen.container.querySelector('.ui-button')!, { detail: { width: 22, height: 22 } });
  fireEvent.layoutchange(screen.container.querySelector('.ui-fab-trigger-measure')!, { detail: { width: 0, height: 0 } });
  expect(root.getAttribute('style')).toContain('width: 160px');
  expect(root.getAttribute('style')).toContain('height: 44px');
});

test('Fab keeps its menu attached after a drag snaps the trigger to the opposite edge', () => {
  const screen = render(<Fab draggable position="right-bottom"><Button label="操作" /></Fab>);
  measure(screen.container);
  const trigger = screen.container.querySelector('.ui-fab-trigger')!;
  fireEvent.touchstart(trigger, { touches: [{ clientX: 330, clientY: 790 }] });
  fireEvent.touchmove(trigger, { touches: [{ clientX: 40, clientY: 400 }] });
  fireEvent.touchend(trigger, { changedTouches: [{ clientX: 40, clientY: 400 }] });
  const root = screen.container.querySelector('.ui-fab')!;
  const menu = screen.container.querySelector('.ui-fab-actions')!;
  expect(root.getAttribute('style')).toContain('left: 16px');
  expect(menu.className).toContain('ui-fab-actions-right');
  expect(menu.getAttribute('style')).toContain('left: 60px');
  expect(menu.getAttribute('style')).toContain('height: 60px');
});

test('Fab opens from its actual default button without synthetic menu measurements', () => {
  const changes: boolean[] = [];
  const screen = render(<Fab onActiveChange={value => changes.push(value)}><Button label="操作" /></Fab>);
  measure(screen.container);
  const button = screen.container.querySelector('.ui-fab-default-trigger')!;
  fireEvent.tap(button);
  expect(changes).toEqual([true]);
  const menu = screen.container.querySelector('.ui-fab-actions')!;
  expect(menu.getAttribute('style')).toContain('bottom: 60px');
  expect(menu.getAttribute('style')).toContain('height: max-content');
  expect(menu.getAttribute('style')).not.toContain('visibility: hidden');
  fireEvent.tap(button);
  expect(changes).toEqual([true, false]);
});
