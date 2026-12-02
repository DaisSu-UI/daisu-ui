import { useInitData, useState } from "@lynx-js/react";
import {
  Button,
  MapPicker,
  MapView,
  RootPortal,
  useConfigProvider,
} from "@daisu-ui/ui";
import type {
  MapCoordinate,
  MapMarker,
  MapPositionSignal,
  MapPlace,
} from "@daisu-ui/ui";
import { DemoGroup, ExampleBlock } from "./shared.js";
import { useDemoLocale } from "../demoLocale.js";
import { requestCurrentLocation } from "../../../lib/mapLocation.js";
import type { mapExamplePages } from "../catalog.js";

const cities = [
  { name: "北京", latitude: 39.9087, longitude: 116.3975 },
  { name: "上海", latitude: 31.2304, longitude: 121.4737 },
  { name: "广州", latitude: 23.1291, longitude: 113.2644 },
];
export function MapExample({
  theme,
  onOpen,
}: {
  theme: "light" | "dark";
  onOpen: (page: (typeof mapExamplePages)[number]["id"]) => void;
}) {
  const { text } = useDemoLocale();
  const previewHeight = useConfigProvider().environment.viewportHeight || 760;
  const init = useInitData() as { browserMedia?: boolean };
  const [hideSearch, setHideSearch] = useState(false),
    [radius, setRadius] = useState(1000),
    [preview, setPreview] = useState(false);
  const [savedPlace, setSavedPlace] = useState<MapPlace | null>(null),
    [pickerValue, setPickerValue] = useState<MapPlace | null>(null);
  const [editing, setEditing] = useState(false),
    [controlled, setControlled] = useState(false),
    [testTimeout, setTestTimeout] = useState(false);
  const [testDenied, setTestDenied] = useState(false);
  const [city, setCity] = useState(0);
  const [zoom, setZoom] = useState(14);
  const [cameraCenter, setCameraCenter] = useState<MapCoordinate>(cities[0]!);
  const [viewport, setViewport] = useState({ ...cities[0]!, zoom: 14 });
  const [gestures, setGestures] = useState(true);
  const [selectable, setSelectable] = useState(true);
  const [showMarkers, setShowMarkers] = useState(true);
  const [selected, setSelected] = useState<MapCoordinate>(cities[0]!);
  const [lastEvent, setLastEvent] = useState("等待地图加载");
  const [error, setError] = useState("");
  const center = cities[city]!;
  const markers: MapMarker[] = showMarkers
    ? [
        {
          id: "center",
          title: `${center.name} · 可拖动标记`,
          latitude: center.latitude,
          longitude: center.longitude,
          draggable: true,
        },
        {
          id: "east",
          title: "附近标记",
          latitude: center.latitude + 0.006,
          longitude: center.longitude + 0.009,
        },
      ]
    : [];
  const select = (event: MapPositionSignal) => {
    "background only";
    if (Number.isFinite(event.latitude) && Number.isFinite(event.longitude))
      setSelected(event);
    setLastEvent(
      `${event.type} · ${event.source ?? ""}${event.markerId ? ` · ${event.markerId}` : ""}`,
    );
  };
  return (
    <DemoGroup title="地图">
      <ExampleBlock title="场景示例">
        <view className="demo-native-actions">
          <Button
            label={text("地图选址")}
            onTap={() => {
              "background only";
              onOpen("map-picker");
            }}
          />
          <Button
            label={text("位置详情")}
            onTap={() => {
              "background only";
              onOpen("map-location");
            }}
          />
        </view>
        <text className="demo-native-hint">
          {text(
            "地图选址与位置详情的底部面板均使用 FloatingPanel，可拖动展开。",
          )}
        </text>
      </ExampleBlock>
      <ExampleBlock title="选址组件配置">
        <view className="demo-native-actions">
          <Button
            size="small"
            label={text(hideSearch ? "显示搜索框" : "隐藏搜索框")}
            onTap={() => {
              "background only";
              setHideSearch((value) => !value);
            }}
          />
          {[500, 1000, 3000, 10000].map((value) => (
            <Button
              key={value}
              size="small"
              label={`${value}m`}
              variant={radius === value ? "solid" : "plain"}
              onTap={() => {
                "background only";
                setRadius(value);
              }}
            />
          ))}
          <Button
            label={text("预览选址配置")}
            onTap={() => {
              "background only";
              setEditing(false);
              setTestTimeout(false);
              setTestDenied(false);
              setPickerValue(null);
              setPreview(true);
            }}
          />
          <Button
            size="small"
            label={text(controlled ? "切换非受控" : "切换受控")}
            onTap={() => {
              "background only";
              setControlled((value) => !value);
            }}
          />
          <Button
            size="small"
            disabled={!savedPlace}
            label={text("编辑上次选址")}
            onTap={() => {
              "background only";
              setEditing(true);
              setTestTimeout(false);
              setTestDenied(false);
              setPickerValue(savedPlace);
              setPreview(true);
            }}
          />
          <Button
            size="small"
            label={text("测试定位超时")}
            onTap={() => {
              "background only";
              setEditing(false);
              setTestTimeout(true);
              setTestDenied(false);
              setPickerValue(null);
              setPreview(true);
            }}
          />
        </view>
        <text className="demo-native-hint">
          {text(`搜索半径上限：${radius}m`)}
        </text>
        <view className="demo-native-actions">
          {cities.map((item, index) => (
            <Button
              key={item.name}
              size="small"
              variant={city === index ? "solid" : "plain"}
              label={item.name}
              onTap={() => {
                "background only";
                setCity(index);
              }}
            />
          ))}
          <Button
            size="small"
            label={text("测试拒绝定位后搜索")}
            onTap={() => {
              "background only";
              setTestDenied(true);
              setTestTimeout(false);
              setHideSearch(false);
              setEditing(false);
              setPickerValue(null);
              setPreview(true);
            }}
          />
        </view>
        <text className="demo-native-hint">
          {text(`无定位时搜索中心：${center.name}；每页 10 条，支持加载更多`)}
        </text>
        {savedPlace ? (
          <text className="demo-native-hint">
            {text("上次确认")}：{savedPlace.name} · {savedPlace.address} ·{" "}
            {savedPlace.source} · {savedPlace.coordinateSystem} ·{" "}
            {savedPlace.matchBasis}
          </text>
        ) : null}
        <RootPortal>
          {preview ? (
            <view
              style={{
                position: "fixed",
                top: "0px",
                left: "0px",
                width: "100%",
                height: `${previewHeight}px`,
                zIndex: 2000,
              }}
            >
              {preview ? (
                <MapPicker
                  {...(controlled
                    ? { value: pickerValue }
                    : { defaultValue: editing ? savedPlace : undefined })}
                  locationTimeout={testTimeout ? 1000 : 20000}
                  searchCenter={center}
                  pageSize={10}
                  panelZIndex={2010}
                  style={{ height: `${previewHeight}px`, flexShrink: 0 }}
                  hideSearch={hideSearch}
                  maxSearchRadius={radius}
                  dark={theme === "dark"}
                  requestLocation={(receive) => {
                    "background only";
                    if (testDenied) {
                      receive({ error: "location_permission_denied" });
                      return () => {};
                    }
                    if (testTimeout) return () => {};
                    return requestCurrentLocation(!!init.browserMedia, receive);
                  }}
                  onChange={({ place }) => {
                    "background only";
                    setPickerValue(place);
                  }}
                  onCancel={() => {
                    "background only";
                    setPreview(false);
                  }}
                  onConfirm={({ place }) => {
                    "background only";
                    setSelected(place);
                    setSavedPlace(place);
                    setPreview(false);
                  }}
                />
              ) : null}
            </view>
          ) : null}
        </RootPortal>
      </ExampleBlock>
      <ExampleBlock title="地图、标记与拖动选址">
        <MapView
          center={cameraCenter}
          zoom={zoom}
          markers={markers}
          gestures={gestures}
          selectable={selectable}
          dark={theme === "dark"}
          onReady={(event) => {
            "background only";
            setError("");
            select(event);
          }}
          onSelect={select}
          onMarkerTap={select}
          onMarkerDragEnd={select}
          onRegionChange={(event) => {
            "background only";
            setViewport({ ...center, ...event });
            setLastEvent(`地图移动结束 · 缩放 ${event.zoom.toFixed(1)}`);
          }}
          onError={(event) => {
            "background only";
            setError(event.message ?? "地图加载失败");
          }}
        />
        <text className="demo-native-status">
          {text(
            `已选坐标：${selected.latitude.toFixed(6)}, ${selected.longitude.toFixed(6)}`,
          )}
        </text>
        <text className="demo-native-hint">{text(lastEvent)}</text>
        <text className="demo-native-hint">
          {text(
            "拖动地图后，中心图钉对应选址结果；长按可拖动标记。坐标使用 GCJ-02。",
          )}
        </text>
        {error ? (
          <text className="demo-native-error">{text(error)}</text>
        ) : null}
      </ExampleBlock>
      <ExampleBlock title="组件配置">
        <view className="demo-native-actions">
          {cities.map((item, index) => (
            <Button
              key={item.name}
              size="small"
              label={text(item.name)}
              onTap={() => {
                "background only";
                setCity(index);
                setCameraCenter(item);
                setSelected(item);
                setError("");
              }}
            />
          ))}
          <Button
            size="small"
            label={text("放大")}
            onTap={() => {
              "background only";
              setCameraCenter(viewport);
              setZoom(Math.min(20, viewport.zoom + 1));
            }}
          />
          <Button
            size="small"
            label={text("缩小")}
            onTap={() => {
              "background only";
              setCameraCenter(viewport);
              setZoom(Math.max(3, viewport.zoom - 1));
            }}
          />
          <Button
            size="small"
            label={text(gestures ? "禁用手势" : "启用手势")}
            onTap={() => {
              "background only";
              setGestures((value) => !value);
            }}
          />
          <Button
            size="small"
            label={text(showMarkers ? "隐藏标记" : "显示标记")}
            onTap={() => {
              "background only";
              setShowMarkers((value) => !value);
            }}
          />
          <Button
            size="small"
            label={text(selectable ? "关闭选址" : "开启选址")}
            onTap={() => {
              "background only";
              setSelectable((value) => !value);
            }}
          />
        </view>
      </ExampleBlock>
    </DemoGroup>
  );
}
