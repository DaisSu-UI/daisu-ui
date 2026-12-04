import { afterEach, expect, rstest, test } from '@rstest/core';
import { cleanup, fireEvent, render } from '@lynx-js/react/testing-library';
import { ConfigProvider } from './ConfigProvider.js';
import { MapLocation } from './MapLocation.js';
import type { MapPlace } from './MapView.js';

afterEach(cleanup);
const place: MapPlace = { id: 'saved', name: '原位置', address: '原地址', latitude: 36.67, longitude: 117.13 };
function signal(_map: Element, detail: object) {
  fireEvent(lynx.createSelectorQuery().select('daisu-map') as unknown as Element, Object.assign(new Event('bindEvent:mapevent'), { eventName: 'mapevent', eventType: 'bindEvent', detail }));
}

test('read-only map permits camera gestures while select and marker drag signals cannot move the business pin', () => {
  const screen = render(<MapLocation mode="native" value={place} />);
  const map = screen.container.querySelector('daisu-map')!;
  const config = () => JSON.parse(map.getAttribute('map-config')!);
  expect(config()).toMatchObject({ selectable: false, gestures: true, center: { latitude: 36.67, longitude: 117.13 }, markers: [{ id: 'saved', latitude: 36.67, longitude: 117.13, draggable: false }] });
  signal(map, { type: 'regionchange', source: 'gesture', latitude: 35, longitude: 118, zoom: 18 });
  expect(config()).toMatchObject({ center: { latitude: 35, longitude: 118 }, zoom: 18, markers: [{ latitude: 36.67, longitude: 117.13, draggable: false }] });
  for (const type of ['select', 'markertap', 'markerdragend']) signal(map, { type, source: 'gesture', latitude: 34, longitude: 119, zoom: 19 });
  expect(config()).toMatchObject({ center: { latitude: 35, longitude: 118 }, zoom: 18, markers: [{ latitude: 36.67, longitude: 117.13 }] });
  fireEvent.tap(screen.container.querySelector('.ui-map-location-recenter .ui-button')!);
  expect(config()).toMatchObject({ center: { latitude: 36.67, longitude: 117.13 }, zoom: 18, markers: [{ latitude: 36.67, longitude: 117.13, draggable: false }] });
  expect(config().query).toBeUndefined();
  expect(config().reverseQuery).toBeUndefined();
  expect(screen.getByText('原位置')).toBeTruthy();
  expect(screen.getByText('36.670000, 117.130000')).toBeTruthy();
  expect(screen.container.querySelector('.ui-map-picker')).toBeNull();
  expect(screen.container.querySelector('.ui-search')).toBeNull();
});

test('only external values replace the fixed location, theme changes preserve the camera, and hiding releases the map', () => {
  const draw = (value: MapPlace | null, active = true, theme: 'light' | 'dark' = 'light') => <ConfigProvider theme={theme}><MapLocation mode="native" value={value} active={active} /></ConfigProvider>;
  const screen = render(draw(place));
  signal(screen.container.querySelector('daisu-map')!, { type: 'regionchange', source: 'gesture', latitude: 35, longitude: 118, zoom: 18 });
  screen.rerender(draw(place, true, 'dark'));
  expect(JSON.parse(screen.container.querySelector('daisu-map')!.getAttribute('map-config')!)).toMatchObject({ dark: true, center: { latitude: 35, longitude: 118 }, markers: [{ latitude: 36.67, longitude: 117.13 }] });
  screen.rerender(draw({ ...place, latitude: 31.23, longitude: 121.47 }));
  expect(JSON.parse(screen.container.querySelector('daisu-map')!.getAttribute('map-config')!)).toMatchObject({ center: { latitude: 31.23, longitude: 121.47 }, markers: [{ latitude: 31.23, longitude: 121.47 }] });
  screen.rerender(draw(place, false));
  expect(screen.container.querySelector('daisu-map')).toBeNull();
  screen.rerender(draw(null));
  expect(screen.container.querySelector('daisu-map')).toBeNull();
  expect(screen.getByText('暂无位置信息')).toBeTruthy();
  screen.rerender(draw({ ...place, latitude: 91 }));
  expect(screen.container.querySelector('daisu-map')).toBeNull();
});

test('dimension control defaults to 2D, toggles only the camera view, and can be hidden', () => {
  const screen = render(<MapLocation mode="native" value={place} />);
  const config = () => JSON.parse(screen.container.querySelector('daisu-map')!.getAttribute('map-config')!);
  const button = () => screen.container.querySelector('.ui-map-location-dimension .ui-button')!;
  expect(config()).toMatchObject({ pitch: 0, bearing: 0 });
  const markers = config().markers;
  signal(screen.container.querySelector('daisu-map')!, { type: 'regionchange', source: 'gesture', latitude: 35, longitude: 118, zoom: 18 });
  expect(button().getAttribute('accessibility-label')).toBe('切换到 3D 地图');
  fireEvent.tap(button());
  expect(config()).toMatchObject({ pitch: 48, bearing: -18, center: { latitude: 35, longitude: 118 }, zoom: 18, markers });
  fireEvent.tap(screen.container.querySelector('.ui-map-location-recenter .ui-button')!);
  expect(config()).toMatchObject({ pitch: 48, bearing: -18, zoom: 18, markers });
  fireEvent.tap(button());
  expect(config()).toMatchObject({ pitch: 0, bearing: 0, zoom: 18, markers });
  screen.rerender(<MapLocation mode="native" value={place} showDimensionControl={false} />);
  expect(screen.container.querySelector('.ui-map-location-dimension')).toBeNull();
  expect(config()).toMatchObject({ pitch: 0, bearing: 0, markers });
});

test('errors and back are reported without starting selection, and empty labels are localized', () => {
  const onError = rstest.fn(), onBack = rstest.fn();
  const screen = render(<ConfigProvider locale="en-US"><MapLocation mode="native" value={place} onError={onError} onBack={onBack} /></ConfigProvider>);
  signal(screen.container.querySelector('daisu-map')!, { type: 'error', message: '地图加载失败' });
  expect(onError).toHaveBeenCalledExactlyOnceWith({ type: 'error', message: '地图加载失败' });
  expect(screen.getByText('地图加载失败')).toBeTruthy();
  expect(screen.container.querySelector('.ui-map-location-recenter .ui-button')!.getAttribute('accessibility-label')).toBe('Return to location');
  fireEvent.tap(screen.container.querySelector('.ui-map-location-back .ui-button')!);
  expect(onBack).toHaveBeenCalledTimes(1);
  screen.rerender(<ConfigProvider locale="zh-TW"><MapLocation value={null} /></ConfigProvider>);
  expect(screen.getByText('暫無位置資訊')).toBeTruthy();
});


test('reopening a hidden location view restores the default 2D camera', () => {
  const draw = (active: boolean) => <MapLocation mode="native" value={place} active={active} />;
  const screen = render(draw(true));
  fireEvent.tap(screen.container.querySelector('.ui-map-location-dimension .ui-button')!);
  expect(JSON.parse(screen.container.querySelector('daisu-map')!.getAttribute('map-config')!)).toMatchObject({ pitch: 48 });
  screen.rerender(draw(false));
  expect(screen.container.querySelector('daisu-map')).toBeNull();
  screen.rerender(draw(true));
  expect(JSON.parse(screen.container.querySelector('daisu-map')!.getAttribute('map-config')!)).toMatchObject({ pitch: 0, bearing: 0 });
  expect(screen.container.querySelector('.ui-map-location-dimension .ui-button')!.getAttribute('accessibility-label')).toBe('切换到 3D 地图');
});
