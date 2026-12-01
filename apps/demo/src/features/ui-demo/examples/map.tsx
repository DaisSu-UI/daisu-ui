import { useState } from '@lynx-js/react';
import { Button, MapView } from '@daisu-ui/ui';
import type { MapCoordinate, MapMarker, MapPositionSignal } from '@daisu-ui/ui';
import { DemoGroup, ExampleBlock } from './shared.js';
import { useDemoLocale } from '../demoLocale.js';
import type { mapExamplePages } from '../catalog.js';

const cities = [
  { name: '北京', latitude: 39.9087, longitude: 116.3975 },
  { name: '上海', latitude: 31.2304, longitude: 121.4737 },
  { name: '广州', latitude: 23.1291, longitude: 113.2644 },
];
export function MapExample({ theme, onOpen }: { theme: 'light' | 'dark'; onOpen: (page: typeof mapExamplePages[number]['id']) => void }) {
  const { text } = useDemoLocale();
  const [city, setCity] = useState(0);
  const [zoom, setZoom] = useState(14);
  const [cameraCenter, setCameraCenter] = useState<MapCoordinate>(cities[0]!);
  const [viewport, setViewport] = useState({ ...cities[0]!, zoom: 14 });
  const [gestures, setGestures] = useState(true);
  const [selectable, setSelectable] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [selected, setSelected] = useState<MapCoordinate>(cities[0]!);
  const [lastEvent, setLastEvent] = useState('等待地图加载');
  const [error, setError] = useState('');
  const center = cities[city]!;
  const markers: MapMarker[] = showMarkers ? [
    { id: 'center', title: `${center.name} · 可拖动标记`, latitude: center.latitude, longitude: center.longitude, draggable: true },
    { id: 'east', title: '附近标记', latitude: center.latitude + 0.006, longitude: center.longitude + 0.009 },
  ] : [];
  const select = (event: MapPositionSignal) => {
    'background only';
    if (Number.isFinite(event.latitude) && Number.isFinite(event.longitude)) setSelected(event);
    setLastEvent(`${event.type} · ${event.source ?? ''}${event.markerId ? ` · ${event.markerId}` : ''}`);
  };
  return <DemoGroup title="地图">
    <ExampleBlock title="场景示例"><view className="demo-native-actions">
      <Button label={text('地图选址')} onTap={() => { 'background only'; onOpen('map-picker'); }} />
      <Button label={text('位置详情')} onTap={() => { 'background only'; onOpen('map-location'); }} />
    </view><text className="demo-native-hint">{text('地图选址与位置详情的底部面板均使用 FloatingPanel，可拖动展开。')}</text></ExampleBlock>
    <ExampleBlock title="地图、标记与拖动选址">
      <MapView center={cameraCenter} zoom={zoom}
        markers={markers} gestures={gestures} selectable={selectable} dark={theme === 'dark'}
        onReady={event => { 'background only'; setError(''); select(event); }} onSelect={select}
        onMarkerTap={select} onMarkerDragEnd={select}
        onRegionChange={event => { 'background only'; setViewport({ ...center, ...event }); setLastEvent(`地图移动结束 · 缩放 ${event.zoom.toFixed(1)}`); }}
        onError={event => { 'background only'; setError(event.message ?? '地图加载失败'); }} />
      <text className="demo-native-status">{text(`已选坐标：${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}`)}</text>
      <text className="demo-native-hint">{text(lastEvent)}</text>
      <text className="demo-native-hint">{text('拖动地图后，中心图钉对应选址结果；长按可拖动标记。坐标使用 GCJ-02。')}</text>
      {error ? <text className="demo-native-error">{text(error)}</text> : null}
    </ExampleBlock>
    <ExampleBlock title="组件配置"><view className="demo-native-actions">
      {cities.map((item, index) => <Button key={item.name} size="small" label={text(item.name)} onTap={() => { 'background only'; setCity(index); setCameraCenter(item); setSelected(item); setError(''); }} />)}
      <Button size="small" label={text('放大')} onTap={() => { 'background only'; setCameraCenter(viewport); setZoom(Math.min(20, viewport.zoom + 1)); }} />
      <Button size="small" label={text('缩小')} onTap={() => { 'background only'; setCameraCenter(viewport); setZoom(Math.max(3, viewport.zoom - 1)); }} />
      <Button size="small" label={text(gestures ? '禁用手势' : '启用手势')} onTap={() => { 'background only'; setGestures(value => !value); }} />
      <Button size="small" label={text(showMarkers ? '隐藏标记' : '显示标记')} onTap={() => { 'background only'; setShowMarkers(value => !value); }} />
      <Button size="small" label={text(selectable ? '关闭选址' : '开启选址')} onTap={() => { 'background only'; setSelectable(value => !value); }} />
    </view></ExampleBlock>
  </DemoGroup>;
}
