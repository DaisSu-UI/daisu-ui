import { expect, test } from '@rstest/core';
import { cleanup, fireEvent, render, waitFor } from '@lynx-js/react/testing-library';
import { Overlay } from './Overlay.js';
import { Popup } from './Popup.js';

test('Overlay is controlled, honors content tap boundaries and completes both lifecycle sequences', async () => {
  const events: string[] = [];
  let taps = 0;
  const props = { duration: 0, onBeforeEnter: () => events.push('before-enter'), onEnter: () => events.push('enter'), onAfterEnter: () => events.push('after-enter'), onBeforeLeave: () => events.push('before-leave'), onLeave: () => events.push('leave'), onAfterLeave: () => events.push('after-leave'), onTap: () => taps++ };
  try {
    const screen = render(<Overlay {...props} />);
    expect(screen.container.querySelector('.ui-overlay')).toBeNull();
    screen.rerender(<Overlay {...props} show><view catchtap={() => {}}><text>内容</text></view></Overlay>);
    await waitFor(() => expect(events).toEqual(['before-enter', 'enter', 'after-enter']));
    expect(screen.container.querySelector('.ui-overlay-content')!.getAttribute('consume-slide-event')).toBe('[[-180,180]]');
    expect(screen.container.querySelector('.ui-overlay')!.getAttribute('native-interaction-enabled')).toBe('true');
    fireEvent.tap(screen.container.querySelector('.ui-overlay')!);
    expect(taps).toBe(1);
    screen.rerender(<Overlay {...props} />);
    // iOS platform gestures are independent of user-interaction-enabled. A
    // retained hidden shell must relinquish platform swipe consumption as well.
    expect(screen.container.querySelector('.ui-overlay-content')!.hasAttribute('consume-slide-event')).toBe(false);
    // The backdrop continues to catch taps while fading out, but cannot request another close.
    fireEvent.tap(screen.container.querySelector('.ui-overlay')!);
    expect(taps).toBe(1);
    await waitFor(() => expect(events).toEqual(['before-enter', 'enter', 'after-enter', 'before-leave', 'leave', 'after-leave']));
    expect((screen.container.querySelector('.ui-overlay') as HTMLElement).style.display).toBe('none');
    expect(screen.container.querySelector('.ui-overlay')!.getAttribute('native-interaction-enabled')).toBe('false');
    screen.rerender(<Overlay {...props} show><text>重新打开</text></Overlay>);
    await waitFor(() => expect(screen.container.querySelector('.ui-overlay')!.getAttribute('native-interaction-enabled')).toBe('true'));
    expect(screen.container.querySelector('.ui-overlay-content')!.getAttribute('consume-slide-event')).toBe('[[-180,180]]');
  } finally { cleanup(); }
});


test('Optional blur stays on the backdrop and lets Popup handle dismissal', async () => {
  const reasons: string[] = [];
  const options = { duration: 0, backdropBlur: 4, onClose: (reason: string) => reasons.push(reason) };
  try {
    const screen = render(<Popup {...options} show modal={false}><text>弹窗内容</text></Popup>);
    expect(screen.container.querySelector('.ui-overlay-blur')).toBeNull();
    screen.rerender(<Popup {...options} show><text>弹窗内容</text></Popup>);
    await waitFor(() => expect(screen.container.querySelector('.ui-overlay-blur')).toBeTruthy());
    const material = screen.container.querySelector('.ui-overlay-blur')!;
    expect(material.getAttribute('blur-radius')).toBe('4px');
    expect(material.getAttribute('user-interaction-enabled')).toBe('false');
    expect(material.getAttribute('native-interaction-enabled')).toBe('false');
    expect(screen.container.querySelector('.ui-popup .ui-overlay-blur')).toBeNull();
    fireEvent.tap(screen.container.querySelector('.ui-overlay')!);
    expect(reasons).toEqual(['modal']);
    screen.rerender(<Popup {...options} show={false} />);
    await waitFor(() => expect((screen.container.querySelector('.ui-overlay') as HTMLElement).style.display).toBe('none'));
  } finally { cleanup(); }
});
