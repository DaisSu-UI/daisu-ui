import type { CSSProperties } from "@lynx-js/types";
import { Button } from "./Button.js";
import { Icon } from "./Icon.js";
import { useThemeColor } from "./themeColor.js";
import { FloatingPanel } from "./FloatingPanel.js";
import { Loading } from "./Loading.js";
import { MapView } from "./MapView.js";
import { Search } from "./Search.js";
import { MapPickerRoot } from "./primitives/MapPicker.js";
import type { MapPickerRootState } from "./primitives/MapPicker.js";
import type {
  MapCoordinate,
  MapPlace,
  MapAddressComponents,
} from "./nativeElementModel.js";
import type { ElementMode } from "./nativeElementBackend.js";
import type { MapLocationGeocoding } from "./mapLocationMatch.js";
export type MapPickerLocation = MapCoordinate & {
  /** 逆地理解析返回的地点名称，不要传入“在某处附近”等定位描述。 */
  name?: string;
  /** 逆地理结果能确认对应 POI 时提供，用于与附近列表去重；AOI ID 不得混用。 */
  poiId?: string;
  /** 逆地理建筑、POI 与区域候选；组件统一结合距离和定位精度匹配名称。 */
  geocoding?: MapLocationGeocoding;
  /** 定位精度，单位米；缺失时提示质量未知。 */
  accuracy?: number;
  /** 定位时间，Unix 毫秒；不要用地址解析完成时间替代定位时间。 */
  timestamp?: number;
  /** 逆地理编码得到的真实定位地址，失败时可省略。 */
  address?: string;
  addressComponents?: MapAddressComponents;
};
export type MapPickerLocationReply = {
  data?: MapPickerLocation;
  error?: string;
};
export type MapPickerProps = {
  /** 受控选址；null 表示未选中，父组件须在 onChange 中接收新值。 */
  value?: MapPlace | null;
  /** 非受控初始选址，仅首次读取；已有地址不会被首次自动定位覆盖。 */
  defaultValue?: MapPlace | null;
  /** 获取真实 GCJ-02 定位；返回取消函数，在页面隐藏或卸载时调用。 */
  requestLocation: (
    receive: (result: MapPickerLocationReply) => void,
  ) => (() => void) | void;
  /** 获取定位回包的总时限，包含重试；坐标回包后地址由 queryTimeout 单独限时。默认 20000。 */
  locationTimeout?: number;
  /** 可接受的定位精度上限，单位米，默认 100。 */
  maxLocationAccuracy?: number;
  /** 可接受的定位结果最大年龄，单位毫秒，默认 60000。 */
  maxLocationAge?: number;
  /** 定位结果过期或精度不达标时的重试次数，0–3，默认 1。 */
  locationRetryCount?: number;
  /** 隐藏搜索框，不占位；仍可拖动选址、查询附近地点。默认 false。 */
  hideSearch?: boolean;
  /** 显示定位精度及质量说明，默认 true；不影响定位质量校验。 */
  showLocationInfo?: boolean;
  /** 无设备定位、按地图中心搜索时显示说明，默认 true。 */
  showSearchCenterHint?: boolean;
  /** 关键词搜索半径，单位米，默认 10000，受 maxSearchRadius 限制。 */
  searchRadius?: number;
  /** 附近地点半径，单位米，默认 1500，受 maxSearchRadius 限制。 */
  nearbyRadius?: number;
  /** 所有地点查询的半径上限，单位米，100–10000，默认 10000。 */
  maxSearchRadius?: number;
  /** 首次定位完成前的底图中心，不作为真实定位或确认结果。 */
  defaultCenter?: MapCoordinate;
  /** 无设备定位时可按此 GCJ-02 中心搜索；不作为真实位置。 */
  searchCenter?: MapCoordinate;
  /** 地点查询/逆地理总时限（毫秒），默认 25000。 */
  queryTimeout?: number;
  /** 每页地点数，1–30，默认 20。 */
  pageSize?: number;
  /** 隐藏的路由须设置 false，以取消定位并释放地图。默认 true。 */
  active?: boolean;
  variant?: "picker" | "location";
  mode?: ElementMode;
  dark?: boolean;
  statusBarHeight?: number;
  safeAreaBottom?: number;
  /** 浮动面板层级，默认 10；嵌入弹层时应高于外层遮罩。 */
  panelZIndex?: number;
  className?: string;
  style?: CSSProperties;
  onChange?: (event: { place: MapPlace }) => void;
  onConfirm?: (event: {
    place: MapPlace;
    location?: MapPickerLocation;
  }) => void;
  onCancel?: () => void;
};
const selectedGlyph = (color: string) =>
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M4 12L9 17L20 6" fill="none" stroke="'+color+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function MatchedPlaceText({
  value,
  keyword,
}: {
  value: string;
  keyword: string;
}) {
  const needle = keyword.trim();
  if (!needle) return <>{value}</>;
  const source = value.toLocaleLowerCase(),
    target = needle.toLocaleLowerCase();
  const parts = [];
  let start = 0,
    index = source.indexOf(target);
  while (index >= 0) {
    if (index > start) parts.push(value.slice(start, index));
    parts.push(
      <text key={index} className="ui-map-picker-search-match">
        {value.slice(index, index + needle.length)}
      </text>,
    );
    start = index + needle.length;
    index = source.indexOf(target, start);
  }
  if (start < value.length) parts.push(value.slice(start));
  return <>{parts}</>;
}
function MapPickerContent(state: MapPickerRootState) {
  const selectedColor = useThemeColor(undefined, '--cso-ui-primary');
  const {
    props,
    text,
    kind,
    theme,
    setHeight,
    shown,
    low,
    high,
    camera,
    userLocation,
    locationInfo,
    resolvingLocation,
    savedSelection,
    zoom,
    threeD,
    setThreeD,
    ready,
    locating,
    selected,
    places,
    loading,
    locationError,
    queryError,
    mapError,
    query,
    reverseQuery,
    receiveAddress,
    loadingMore,
    hasMore,
    total,
    page,
    loadMore,
    retryQuery,
    retryAddress,
    addressError,
    keyword,
    setKeyword,
    resultKeyword,
    focused,
    setFocused,
    setPanelHeight,
    search,
    locationPending,
    relocate,
    request,
    select,
    receive,
    setCamera,
    setZoom,
    setReady,
    setMapError,
    setPlaces,
    setLoading,
    browse,
    maxSearchRadius,
    hideSearch,
    choose,
    height,
  } = state;
  return (
    <view
      className={`ui-map-picker ui-map-picker-${kind} ${props.className ?? ""}`}
      style={{ height: "100%", ...props.style }}
      bindlayoutchange={(event) => {
        "background only";
        if (event.detail.height > 0) setHeight(event.detail.height);
      }}
    >
      <view
        className="ui-map-picker-stage"
        style={{ height: `${Math.max(0, height - shown)}px` }}
      >
        <MapView
          mode={props.mode}
          maxSearchRadius={maxSearchRadius}
          center={camera}
          userLocation={userLocation}
          zoom={zoom}
          pitch={threeD ? 48 : 0}
          bearing={threeD ? -18 : 0}
          selectable
          dark={theme === "dark"}
          style={{ height: "100%" }}
          query={query}
          reverseQuery={reverseQuery}
          onAddress={receiveAddress}
          onRegionChange={(point) => {
            "background only";
            if (point.source === "gesture" && !locationPending.current) {
              setCamera({
                latitude: point.latitude,
                longitude: point.longitude,
              });
              setZoom(point.zoom);
            }
          }}
          onReady={() => {
            "background only";
            setReady(true);
            setMapError("");
          }}
          onSelect={select}
          onPlaces={receive}
          onError={(error) => {
            "background only";
            setMapError(error.message);
            setReady(false);
            setPlaces([]);
            setLoading(false);
          }}
        />
      </view>
      <view
        className="ui-map-picker-topbar"
        style={{ top: `${Math.max(0, props.statusBarHeight ?? 0) + 12}px` }}
      >
        <view
          className={
            kind === "picker" ? "ui-map-picker-cancel" : "ui-map-picker-back"
          }
        >
          <Button
            icon={<Icon name={kind === "picker" ? "close" : "left"} size={24} color="var(--cso-ui-text)" />}
            accessibilityLabel={text(kind === "picker" ? "取消" : "返回")}
            onTap={props.onCancel}
            tone="info" variant="plain" effect="glass" round size="large"
          />
        </view>
        {kind === "picker" ? (
          <view className="ui-map-picker-send">
            <Button
              disabled={!ready || locating || loading || !selected || (resolvingLocation && selected.source === "location")}
              icon={<Icon name="check" size={24} color="var(--cso-ui-primary)" />}
              accessibilityLabel={text("确认")}
              tone="primary" variant="plain" effect="glass" round size="large"
              onTap={() => {
                "background only";
                if (selected)
                  props.onConfirm?.({
                    place: {
                      ...selected,
                      coordinateSystem: "gcj02",
                      source: selected.source ?? "saved",
                    },
                    location: locationInfo,
                  });
              }}
            />
          </view>
        ) : null}
      </view>
      {mapError ? (
        <view className="ui-map-picker-error">
          <text>{text(mapError)}</text>
        </view>
      ) : null}
      <view
        className="ui-map-picker-tools"
        style={{ bottom: `${shown}px` }}
        flatten={false}
        native-interaction-enabled
        catchtap={() => { "background only"; }}
      >
        <view
          className="ui-map-picker-locate"
        >
          <Button
            icon={<Icon name="locate" size={24} color="var(--cso-ui-text)" />}
            accessibilityLabel={text("重新定位到我的位置")}
            onTap={relocate}
            tone="info" variant="plain" effect="glass" round size="large"
          />
        </view>
        {kind === "location" ? (
          <view
            className="ui-map-picker-dimension"
            catchtap={() => {
              "background only";
              setThreeD((value) => !value);
            }}
          >
            <text>{threeD ? "2D" : "3D"}</text>
          </view>
        ) : null}
      </view>
      <FloatingPanel
        zIndex={props.panelZIndex}
        anchors={[low, high]}
        height={shown}
        onHeightChange={({ height: value }) => {
          "background only";
          setPanelHeight(value);
        }}
        contentDraggable={!focused}
        safeAreaInsetBottom
        safeAreaBottom={props.safeAreaBottom ?? 0}
        className="ui-map-picker-panel"
        style={{ borderTopLeftRadius: "16px", borderTopRightRadius: "16px" }}
      >
        {kind === "picker" ? (
          !hideSearch ? (
            <>
              <view className="ui-map-picker-search">
                <Search
                  ref={search}
                  value={keyword}
                  placeholder={text("搜索地点")}
                  hideCancel
                  variant="filled"
                  onChange={({ value }) => {
                    "background only";
                    setKeyword(value);
                  }}
                  onFocus={() => {
                    "background only";
                    setFocused(true);
                    setPanelHeight(high);
                  }}
                  onBlur={() => {
                    "background only";
                    setFocused(false);
                  }}
                  onClear={() => {
                    "background only";
                    setKeyword("");
                    request("", browse);
                  }}
                  onSearch={({ value }) => {
                    "background only";
                    search.current?.blur();
                    setFocused(false);
                    setPanelHeight(high);
                    request(value, browse);
                  }}
                />
              </view>
            </>
          ) : null
        ) : ready && selected && !locating && !loading ? (
          <view className="ui-map-picker-address-card">
            <text className="ui-map-picker-address-title">
              {selected.address
                ? `${selected.address}${selected.name}`
                : text(selected.name)}
            </text>
            <text className="ui-map-picker-place-address">
              {selected.latitude.toFixed(6)}, {selected.longitude.toFixed(6)}
            </text>
            <text className="ui-map-picker-help">
              {text("上拉查看附近地点，拖动地图选择其他位置")}
            </text>
          </view>
        ) : null}
        {props.showLocationInfo !== false &&
        kind === "picker" &&
        locationInfo &&
        !resultKeyword &&
        !locating &&
        !loading ? (
          <view className="ui-map-picker-location-info">
            <text className="ui-map-picker-help">
              {locationInfo.accuracy === undefined ||
              locationInfo.timestamp === undefined
                ? text("定位精度或时间未知，请核对位置")
                : `${text("定位精度")} ${Math.round(locationInfo.accuracy)}m`}
              {!locationInfo.address
                ? ` · ${text(resolvingLocation ? "正在解析地址" : "地址暂未解析，可使用坐标选址")}`
                : ""}
            </text>
          </view>
        ) : null}
        {savedSelection && !locating && !loading ? (
          <view className="ui-map-picker-place-row ui-map-picker-saved-selection" bindtap={() => choose(savedSelection)}>
            <view className="ui-map-picker-place-copy">
              <text className="ui-map-picker-place-name" text-maxline="1">
                {savedSelection.name}
              </text>
              <text className="ui-map-picker-place-address" text-maxline="1">
                {savedSelection.address ||
                  `${savedSelection.latitude.toFixed(5)}, ${savedSelection.longitude.toFixed(5)}`}
              </text>
            </view>
            <svg
              className="ui-map-picker-place-check"
              content={selectedGlyph(selectedColor)}
              style={{ opacity: selected?.id === savedSelection.id ? 1 : 0 }}
              accessibility-label={selected?.id === savedSelection.id ? text("已选中") : undefined}
              accessibility-element={selected?.id === savedSelection.id}
            />
          </view>
        ) : null}
        {locating || loading ? (
          <view className="ui-map-picker-loading">
            <Loading size={24} />
          </view>
        ) : null}
        {locationError && !resultKeyword ? (
          <text className="ui-map-picker-query-error">
            {text(locationError)}
          </text>
        ) : null}
        {props.showSearchCenterHint !== false && resultKeyword && !userLocation && !loading ? (
          <text className="ui-map-picker-query-error">
            {text("按地图中心搜索")}
          </text>
        ) : null}
        {queryError ? (
          <view className="ui-map-picker-status">
            <text className="ui-map-picker-query-error">
              {text(queryError)}
            </text>
            <Button
              size="small"
              variant="text"
              label={text("重试查询")}
              onTap={retryQuery}
            />
          </view>
        ) : null}
        {addressError ? (
          <view className="ui-map-picker-status">
            <text className="ui-map-picker-query-error">
              {text(addressError)}
            </text>
            <Button
              size="small"
              variant="text"
              label={text("重试地址解析")}
              onTap={retryAddress}
            />
          </view>
        ) : null}
        {!locating &&
        (!locationError || !!resultKeyword) &&
        !loading &&
        !places.length &&
        !queryError ? (
          <text className="ui-map-picker-empty">
            {text(
              ready
                ? "暂未找到附近地点，仍可选择地图坐标"
                : mapError
                  ? "地图暂不可用"
                  : "等待地图加载",
            )}
          </text>
        ) : null}
        {places.map((place) => (
          <view
            key={place.id}
            className="ui-map-picker-place-row"
            bindtap={() => choose(place)}
          >
            <view className="ui-map-picker-place-copy">
              <text className="ui-map-picker-place-name" text-maxline="1">
                <MatchedPlaceText value={place.name} keyword={resultKeyword} />
              </text>
              <text className="ui-map-picker-place-address" text-maxline="1">
                {place.distance !== undefined
                  ? `${Math.round(place.distance)}m | `
                  : ""}
                {place.address ||
                  `${place.latitude.toFixed(5)}, ${place.longitude.toFixed(5)}`}
              </text>
            </view>
            <svg
              className="ui-map-picker-place-check"
              content={selectedGlyph(selectedColor)}
              style={{ opacity: selected?.id === place.id ? 1 : 0 }}
              accessibility-label={selected?.id === place.id ? text("已选中") : undefined}
              accessibility-element={selected?.id === place.id}
            />
          </view>
        ))}
        {!loading && !locating && places.length > 0 ? (
          <view className="ui-map-picker-status">
            {total !== undefined ? (
              <text className="ui-map-picker-help">
                {text("地点总数")}：{total}
              </text>
            ) : null}
            {loadingMore ? (
              <Loading size={24} />
            ) : hasMore ? (
              <Button
                size="small"
                variant="text"
                label={text("加载更多")}
                onTap={loadMore}
              />
            ) : total !== undefined || page > 1 ? (
              <text>{text("没有更多地点")}</text>
            ) : null}
          </view>
        ) : null}
      </FloatingPanel>
    </view>
  );
}
/** 含地图、搜索、附近地点和 FloatingPanel 的可复用选址组件。 */
export function MapPicker(props: MapPickerProps) {
  return (
    <MapPickerRoot
      {...props}
      render={(state) => <MapPickerContent {...state} />}
    />
  );
}
