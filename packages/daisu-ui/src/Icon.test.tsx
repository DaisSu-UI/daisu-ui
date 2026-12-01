import { expect, test } from '@rstest/core';
import { cleanup, render } from '@lynx-js/react/testing-library';
import { Icon } from './Icon.js';

test('Icon routes SVG resources and inlined SVG assets to the native SVG renderer', () => {
  const svgData = 'data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciLz4=';
  try {
    const screen = render(<Icon name={svgData} />);
    expect(screen.container.querySelector('svg')?.getAttribute('src')).toBe(svgData);
    expect(screen.container.querySelector('image')).toBeNull();
    screen.rerender(<Icon name="https://example.com/icon.svg?v=1" />);
    expect(screen.container.querySelector('svg')?.getAttribute('src')).toBe('https://example.com/icon.svg?v=1');
    screen.rerender(<Icon name="data:image/png;base64,aW1hZ2U=" />);
    expect(screen.container.querySelector('image')?.getAttribute('src')).toBe('data:image/png;base64,aW1hZ2U=');
    expect(screen.container.querySelector('svg')).toBeNull();
  } finally { cleanup(); }
});
