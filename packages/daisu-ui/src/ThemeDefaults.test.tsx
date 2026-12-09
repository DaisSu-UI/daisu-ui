import { afterEach, expect, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { ConfigProvider } from './ConfigProvider.js';
import { Loading } from './Loading.js';
import { Circle } from './Circle.js';
import { Tag } from './Tag.js';
import { Steps, Step } from './Steps.js';
import { Loadmore } from './Loadmore.js';
import { Notify } from './Notify.js';

afterEach(cleanup);

test('default primary SVG controls follow live theme overrides while explicit colors keep precedence', () => {
  const content = <>
    <Loading />
    <Circle value={50} speed={0} />
    <Tag type="primary" variant="plain" icon="check">标签</Tag>
    <Steps active={0}><Step title="当前" icon="check" /></Steps>
    <Loadmore state="error" />
    <Notify visible type="primary" message="通知" duration={0} />
  </>;
  const tree = (primary: string) => <ConfigProvider themeVars={{ primary }}>{content}</ConfigProvider>;
  const screen = render(tree('#7c3aed'));
  for (const [color, readableLabel] of [['#7c3aed', '#6f34d4'], ['#cf4500', '#a63700']] as const) {
    screen.rerender(tree(color));
    for (const selector of ['.ui-loading-circle', '.ui-circle-svg', '.ui-step svg', '.ui-loadmore svg', '.ui-notify-prefix svg'])
      expect(screen.container.querySelector(selector)!.getAttribute('content')).toContain(color);
    // Label glyphs share the readable text role; decorative indicators retain the brand base.
    expect(screen.container.querySelector('.ui-tag-glyph svg')!.getAttribute('content')).toContain(readableLabel);
  }
  screen.rerender(<ConfigProvider themeVars={{ primary: '#7c3aed' }}><Loading color="#0083ff" /><Circle value={50} color="#0083ff" speed={0} /></ConfigProvider>);
  for (const selector of ['.ui-loading-circle', '.ui-circle-svg'])
    expect(screen.container.querySelector(selector)!.getAttribute('content')).toContain('#0083ff');
});
