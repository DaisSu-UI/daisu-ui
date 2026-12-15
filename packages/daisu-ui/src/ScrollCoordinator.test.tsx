import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { ScrollCoordinator } from './ScrollCoordinator.js';
import type { ScrollCoordinatorProps } from './ScrollCoordinator.js';

rstest.mock('@lynx-js/lynx-ui', () => ({
  ScrollCoordinator: ({ id, headers, toolbar, slot }: ScrollCoordinatorProps) =>
    <view id={id} className="mock-native-coordinator">{toolbar}{headers}{slot}</view>,
}));

afterEach(cleanup);

test.each(['Android', 'iOS', 'web', 'web-ssr'])('renders the coordinated regions on %s', platform => {
  const system = lynxTestingEnv.backgroundThread.globalThis.SystemInfo;
  const originalPlatform = system.platform;
  try {
    system.platform = platform;
    const screen = render(<ScrollCoordinator
      id="record"
      toolbar={<text>活动记录</text>}
      headers={<text>本月活动</text>}
      slot={<scroll-view><text>药店走访</text></scroll-view>}
    />);
    const native = !platform.startsWith('web');
    expect(screen.container.querySelector('.mock-native-coordinator') !== null).toBe(native);
    expect(screen.container.querySelector('.ui-scroll-coordinator-web') !== null).toBe(!native);
    expect(screen.container.querySelector('#record')?.textContent).toBe('活动记录本月活动药店走访');
    if (!native) expect(screen.container.querySelector('.ui-scroll-coordinator-web-slot scroll-view')).toBeTruthy();
  } finally {
    system.platform = originalPlatform;
  }
});
