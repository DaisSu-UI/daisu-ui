# MapView 原生地图

页面内地图，原生使用高德，H5 使用 高德 JSAPI 2.0。统一 GCJ-02 坐标，支持标记、拖动选址、地图手势、倾斜视角及地点查询。

```tsx
import { MapView, MapPicker, MapLocation } from '@daisu-ui/ui';
import { MapViewRoot, MapViewSurface, MapViewFrame, MapViewFallback, MapPickerRoot, MapLocationRoot, MapLocationFrame, MapLocationStage, MapLocationControl, MapLocationAddress, MapLocationName, MapLocationDetail, MapLocationStatus } from '@daisu-ui/ui/primitives';
```

## 只读用法

### 固定位置详情

MapLocation 是轻量只读查看组件，允许拖动、缩放地图；固定标记的 GCJ-02 经纬度始终来自 value，标记不可拖动，点击或移动地图不会选点。底图铺满容器，返回按钮浮于左上角；右侧“回到定位点”图标把视野移回 value 坐标并保留当前缩放，不请求设备定位。初次进入和隐藏后重新打开默认以 2D 展示；右侧圆形玻璃 2D/3D 按钮只切换倾角与朝向，保持当前中心、缩放和固定标记。showDimensionControl 默认 true，传 false 可隐藏切换按钮。地址卡浮在地图底部，右侧两个按钮自动避让地址卡。组件不依赖 MapPicker 控制器，不申请设备定位，不执行地点搜索、附近查询或逆地理解析；无搜索、重定位或确认按钮。仅消费方更新 value 才能替换业务位置。value=null 或坐标无效时显示缺省状态；active=false 时卸载地图。应用自行提供 Popup 或页面路由，浏览器注册和原生地图能力与 MapView 相同。

```tsx
import type { MapPlace } from '@daisu-ui/ui';

const place: MapPlace = {
  id: 'saved',
  name: '机构位置',
  address: '机构详细地址',
  latitude: 36.6726,
  longitude: 117.1322,
  coordinateSystem: 'gcj02',
};

<view style={{ height: '600px' }}>
  <MapLocation
    value={place}
    showDimensionControl
    onBack={() => {
      'background only';
      console.log('返回');
    }}
  />
</view>
```

## 交互用法

### 可复用地图选址

MapPicker 是包含搜索、附近地点列表、重定位按钮和 FloatingPanel 的业务选址组件，Demo 使用同一实现。顶部取消和确认使用圆形玻璃图标按钮，右侧重定位与 MapLocation 使用相同玻璃样式；按钮仍提供本地化无障碍名称，确认沿用未就绪、定位中、查询中和无选中项时禁用的行为。hideSearch 默认 false；true 时不渲染搜索区域，仍可拖动选址和选择附近地点。searchRadius 默认 10000 米，nearbyRadius 默认 1500 米；maxSearchRadius 是两类查询共同上限，默认 10000 米，有效范围 100–10000 米。直接使用 MapView 时也可设置 maxSearchRadius。requestLocation 必须由业务提供，回调返回 GCJ-02 坐标或错误，并可返回取消函数；本例明确返回定位不可用，接入时替换为真实宿主/浏览器定位，不使用示例坐标冒充当前位置。隐藏路由时设置 active=false。onConfirm 返回 {place}，由业务决定保存和关闭页面。

```tsx
<MapPicker
  hideSearch
  maxSearchRadius={1000}
  requestLocation={(receive) => {
    'background only';
    receive({ error: 'location_unsupported' });
  }}
  onConfirm={({ place }) => {
    'background only';
    console.log(place);
  }}
/>
```

### 已有地址回显与定位质量

编辑已有地址时传入 value 或 defaultValue（MapPlace，含 id/name/address/latitude/longitude）。value 为受控值，父组件需通过 onChange 接收候选值，传 null 可清空；defaultValue 只在首次读取。已有选值不自动发起设备定位，不会被附近地点回包覆盖；重新定位需用户主动触发。定位回调 data 可包含 accuracy（米）、timestamp（Unix 毫秒）及 address（真实坐标逆地理编码地址）。组件默认接受 100 米以内、60 秒内的结果，对过期/低精度结果最多重试一次，默认等待坐标回包及重试共 20 秒，坐标回包后的地址查询由 queryTimeout 单独限时。App 宿主如需等待系统授权，可传 locationTimeout={0}，由宿主在开始定位后限时并回传结果。元数据缺失会提示质量未知，不冒充高精度；地址失败保留有效坐标并提示。超时、卸载、路由隐藏或外部回填后会调用取消函数并忽略迟到回包，失败保留已有选址并允许手选。onConfirm 的 location 是设备真实定位信息，与用户最终选中的 place 独立。

```tsx
import { useState } from '@lynx-js/react';

const [place, setPlace] = useState<MapPlace | null>(null);

<MapPicker
  value={place}
  onChange={({ place }) => {
    'background only';
    setPlace(place);
  }}
  locationTimeout={20000}
  maxLocationAccuracy={100}
  maxLocationAge={60000}
  locationRetryCount={1}
  requestLocation={(receive) => {
    'background only';
    receive({ error: 'location_unsupported' });
  }}
  onConfirm={({ place, location }) => {
    'background only';
    console.log(place, location);
  }}
/>
```

### 无定位搜索与分页

定位失败或拒绝权限后，仍可按可见地图中心搜索；searchCenter 可指定无定位时的搜索中心，不能冒充真实位置。pageSize 为每页条数（1–30，默认 20），三端页码从 1 开始，支持加载更多、总数与到底提示，翻页追加按 ID 去重且不清空已选项。queryTimeout 默认 25000 毫秒，查询和地址解析独立超时，旧/重复/超时回包均不得覆盖状态；查询失败与地址失败各有重试入口。onConfirm.place 保留 id/name/address/latitude/longitude，并携带 source（location/map/poi/saved）、coordinateSystem=gcj02、poiId、poiCoordinate、addressComponents（province/city/district/adcode/township/street/streetNumber，按服务可用字段返回）和 matchBasis。匹配依据不是楼栋识别准确率承诺。底层 MapView 可独立使用 reverseQuery/onAddress；query.page/pageSize 与 onPlaces.page/total/hasMore 提供分页协议。原生宿主更新地图元素后需重新编译安装。

```tsx
<MapPicker
  searchCenter={{ latitude: 36.6726, longitude: 117.1322 }}
  pageSize={10}
  queryTimeout={25000}
  requestLocation={(receive) => {
    'background only';
    receive({ error: 'location_permission_denied' });
  }}
  onConfirm={({ place }) => {
    'background only';
    console.log(
      place.source,
      place.coordinateSystem,
      place.addressComponents,
      place.poiCoordinate,
      place.matchBasis,
    );
  }}
/>
```

## 组件类型

### 原生地图

默认 mode=auto，组件通过 SystemInfo.platform 和 initData.nativeElements 自行选择后端，业务不需要逐页判断平台。原生先注册 daisu-map 并声明能力；H5 入口调用 registerDaisuWebComponents。可用 native/browser/none 显式覆盖。高德 Key、隐私同意和 SDK 生命周期由宿主提供；H5 需要 Web端（JS API）的 Key 和 securityJsCode 或 serviceHost，不能复用原生 Key；底图与地点搜索统一使用高德，3D 建筑取决于数据覆盖。可通过 userLocation 传入 GCJ-02 真实定位坐标显示独立蓝点；蓝点不随选址相机移动，不启动定位服务；上方箭头固定朝屏幕上方，仅作视觉样式，不代表设备朝向。选址标点采用圆环与细杆。Demo 的地图选址使用 FloatingPanel，位置详情使用轻量 MapLocation，通过宿主或浏览器定位获取当前位置；列表以米显示查询中心到 POI 的距离，定位回包可先只含坐标和质量信息，组件立即移动地图并显示蓝点，再用 reverseQuery 补齐地址，与附近查询并行；附近列表先返回即可显示，地址补齐不再移动相机或重查列表；拖动、手选和重新定位后旧地址回包作废。宿主 location.current 可传 coordinateOnly:true 启用坐标优先，旧宿主可继续返回完整地址。定位成功后将真实坐标对应地点置顶并默认选中，不再自动选最近 POI，不代表所在楼栋识别。宿主可通过 geocoding 提供 buildingName、pois 和 areas；两端使用同一名称匹配规则：建筑区域明确包含定位点优先，其次具体建筑名，再以建筑区域边界与定位误差范围的关系、候选真实距离匹配楼栋；边界落在误差范围内且唯一明确时可细化名称，边界候选接近或精度未知时不推断。已有楼栋匹配遇到小幅定位抖动时，只有同一楼栋、边界超差不超过 5 米、位移不超过精度约束且没有冲突证据时才保留名称；更明确的新建筑证据优先，不改变真实坐标或定位精度。A/B 座距离接近时保留园区级名称，不按服务列表首项或单纯最近 POI 认定楼栋；子 POI 参与匹配，匹配过程不修改真实定位坐标。标题使用逆地理地点名称 name（不是“在某处附近”等定位描述），缺少时用完整地址，均缺失时显示坐标。定位项与附近 POI 优先按 poiId 去重；缺少 ID 时，仅名称、详细地址一致且相距不超过 10 米才合并，同名不同楼栋保留。已有地址回显对所有 source 都执行同地点去重；业务 ID、逆地理 ID 和搜索 ID 不同时，名称和完整地址一致且 10 米内仍合并，只保留回显行及原选中坐标；搜索结果不受该规则过滤。搜索时只显示搜索结果，手选 POI 不重排列表；拖动结束后立即显示居中 loading，覆盖查询防抖等待，不先展示未解析的经纬度地址行；取消旧定位地点置顶；逆地理与附近查询并行，逆地理以中心坐标解析名称、完整地址、省市区，附近查询只提供可选列表。中心点命名优先建筑包含证据和明确建筑名，POI 名称候选限于 25 米以内，不借用远处地点名称；名称无法确认时保留道路或区域地址。确认坐标仍为拖动中心，匹配 POI 的原始坐标单独放在 poiCoordinate；点击列表地点才采用该 POI 坐标。不重新启动设备定位。重新定位会选回真实坐标并刷新附近列表。定位超时、查询错误、空态与质量提示统一居中。

```tsx
<MapView
  center={{ latitude: 39.9087, longitude: 116.3975 }}
  zoom={14}
  markers={[
    {
      id: 'beijing',
      latitude: 39.9087,
      longitude: 116.3975,
      title: '北京',
      draggable: true,
    },
  ]}
  onSelect={(point) => {
    'background only';
    console.log(point);
  }}
/>
```

## Attributes 属性

### MapView

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| center | 标题与内容是否垂直居中 | `MapCoordinate` | — |
| userLocation | GCJ-02 真实定位坐标，绘制独立蓝点；不改变相机，也不启动定位服务。 | `MapCoordinate` | — |
| zoom | zoom 配置 | `number` | — |
| markers | markers 配置 | `readonly MapMarker[]` | — |
| selectable | selectable 配置 | `boolean` | — |
| gestures | gestures 配置 | `boolean` | — |
| dark | dark 配置 | `boolean` | — |
| pitch | pitch 配置 | `number` | — |
| bearing | bearing 配置 | `number` | — |
| maxSearchRadius | 搜索半径上限，单位米，100–10000，默认 10000；不限制地图拖动范围。 | `number` | — |
| query | query 配置 | `MapQuery` | — |
| reverseQuery | reverseQuery 配置 | `MapReverseQuery` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapPicker

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值；传入后由调用方更新 | `MapPlace \| null` | — |
| defaultValue | 非受控模式的初始值 | `MapPlace \| null` | — |
| requestLocation | 获取真实 GCJ-02 定位；返回取消函数，在页面隐藏或卸载时调用。 | `( receive: (result: MapPickerLocationReply) => void, ) => (() => void) \| void` | 必填 |
| locationTimeout | 获取定位回包的总时限，包含重试，默认 20000 毫秒。设为 0 时由定位宿主处理超时。 | `number` | — |
| maxLocationAccuracy | 可接受的定位精度上限，单位米，默认 100。 | `number` | — |
| maxLocationAge | 可接受的定位结果最大年龄，单位毫秒，默认 60000。 | `number` | — |
| locationRetryCount | 定位结果过期或精度不达标时的重试次数，0–3，默认 1。 | `number` | — |
| hideSearch | 隐藏搜索框，不占位；仍可拖动选址、查询附近地点。默认 false。 | `boolean` | — |
| showLocationInfo | 显示定位精度及质量说明，默认 true；不影响定位质量校验。 | `boolean` | — |
| showSearchCenterHint | 无设备定位、按地图中心搜索时显示说明，默认 true。 | `boolean` | — |
| searchRadius | 关键词搜索半径，单位米，默认 10000，受 maxSearchRadius 限制。 | `number` | — |
| nearbyRadius | 附近地点半径，单位米，默认 1500，受 maxSearchRadius 限制。 | `number` | — |
| maxSearchRadius | 所有地点查询的半径上限，单位米，100–10000，默认 10000。 | `number` | — |
| defaultCenter | 首次定位完成前的底图中心，不作为真实定位或确认结果。 | `MapCoordinate` | — |
| searchCenter | 无设备定位时可按此 GCJ-02 中心搜索；不作为真实位置。 | `MapCoordinate` | — |
| queryTimeout | 地点查询/逆地理总时限（毫秒），默认 25000。 | `number` | — |
| pageSize | 每页条数 | `number` | — |
| active | 当前步骤或激活状态 | `boolean` | — |
| variant | 外观变体 | `"picker" \| "location"` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| dark | dark 配置 | `boolean` | — |
| statusBarHeight | statusBarHeight 配置 | `number` | — |
| safeAreaBottom | 底部安全区高度 | `number` | — |
| panelZIndex | 浮动面板层级，默认 10；嵌入弹层时应高于外层遮罩。 | `number` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapLocation

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值；传入后由调用方更新 | `MapPlace \| null` | 必填 |
| active | 当前步骤或激活状态 | `boolean` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| dark | dark 配置 | `boolean` | — |
| zoom | 首次展示或消费方替换位置时的缩放级别，默认 16.7。 | `number` | — |
| showDimensionControl | 显示 2D/3D 切换按钮，默认 true；首次展示为 2D，仅切换视角。 | `boolean` | — |
| statusBarHeight | statusBarHeight 配置 | `number` | — |
| safeAreaBottom | 底部安全区高度 | `number` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapViewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| center | 标题与内容是否垂直居中 | `MapCoordinate` | — |
| userLocation | GCJ-02 真实定位坐标，绘制独立蓝点；不改变相机，也不启动定位服务。 | `MapCoordinate` | — |
| zoom | zoom 配置 | `number` | — |
| markers | markers 配置 | `readonly MapMarker[]` | — |
| selectable | selectable 配置 | `boolean` | — |
| gestures | gestures 配置 | `boolean` | — |
| dark | dark 配置 | `boolean` | — |
| pitch | pitch 配置 | `number` | — |
| bearing | bearing 配置 | `number` | — |
| maxSearchRadius | 搜索半径上限，单位米，100–10000，默认 10000；不限制地图拖动范围。 | `number` | — |
| query | query 配置 | `MapQuery` | — |
| reverseQuery | reverseQuery 配置 | `MapReverseQuery` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapViewSurface

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| id | The unique identifier of the element, ensuring the uniqueness of the entire page | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| class | Used to specify one or more class names for the element. These class names can be used in CSS to apply styles | `string` | — |
| hidden | Element display, All elements is displayed by Default | `boolean` | — |
| animation | Animation Properties | `{ actions: Record<string, unknown>[] }` | — |
| flatten | Used to flatten the specified element, avoiding the creation of a real renderObject to accelerate rendering performance. Its default value is true on `<view>` | `boolean` | — |
| name | 名称或标识 | `string` | — |
| overlap | Used to control overlapRendering on Android | `boolean` | — |
| overlap-ios | Controls whether to overlap the drawing of the background and content to achieve the correct alpha blend effect | `boolean` | — |
| enableLayoutOnly | Layout only | `boolean` | — |
| cssAlignWithLegacyW3C | Legacy API | `boolean` | — |
| accessibility-label | Accessibility reading content | `string` | — |
| accessibility-traits | The combination of accessibility traits that best characterizes the accessibility element. | `\| 'text' \| 'image' \| 'button' \| 'link' \| 'header' \| 'search' \| 'selected' \| 'playable' \| 'keyboard' \| 'summary' \| 'disabled' \| 'updating' \| 'adjustable' \| 'tabbar' \| 'none'` | — |
| accessibility-element | A Boolean value that indicates whether the element is an accessibility element that an assistive app can access. | `boolean` | — |
| accessibility-value | A localized string that contains the value of the accessibility element. | `string` | — |
| accessibility-heading | Sets whether the node represents a heading. | `boolean` | — |
| accessibility-role-description | Sets the class this node comes from, or, sets the custom role description. | `'switch' \| 'checkbox' \| 'image' \| 'progressbar' \| string` | — |
| accessibility-actions | The custom actions of the current accessibility element. | `string[]` | — |
| accessibility-elements-hidden | Whether the element is hidden from the accessibility tree. | `boolean` | — |
| accessibility-exclusive-focus | Whether the element is the only focusable element in the accessibility tree. | `boolean` | — |
| ios-platform-accessibility-id | Used to specify the accessibility identifier of a UIView in iOS, which is only required when accessing the platform accessibility framework. | `string` | — |
| pan-intercept-direction | Direction used to start pan gesture interception. 0 means horizontal, and 1 means vertical. | `0 \| 1` | — |
| pan-intercept-scope | Scope used to decide which external gesture views can be intercepted. 0 means self, 1 means ancestors, 2 means descendants, 3 means self and ancestors, 4 means self and descendants, and 5 means all. | `0 \| 1 \| 2 \| 3 \| 4 \| 5` | — |
| ios-pan-intercept-gesture-class | UIGestureRecognizer's class name, used with `ios-pan-intercept-view-class` and `ios-pan-intercept-view-tag` to identify an external gesture that should be intercepted by pan-intercept. | `string` | — |
| ios-pan-intercept-view-class | UIView's class name, used with `ios-pan-intercept-gesture-class` and `ios-pan-intercept-view-tag` to identify the view bound to an external gesture that should be intercepted by pan-intercept. | `string` | — |
| ios-pan-intercept-view-tag | UIView's tag, used with `ios-pan-intercept-gesture-class` and `ios-pan-intercept-view-class` to identify the view bound to an external gesture that should be intercepted by pan-intercept. | `number` | — |
| focusable | Control whether the component can receive focus | `boolean` | — |
| focus-index | Use two-dimensional coordinates such as "0, 0" to represent the focus priority of the x and y axes respectively. Nodes with the same priority will switch focus based on their position. | `string` | — |
| next-focus-up | Manually specify the node ID that will receive focus when the user presses the "up" arrow key | `string` | — |
| next-focus-down | Manually specify the node ID that will receive focus when the user presses the "down" arrow key | `string` | — |
| next-focus-left | Manually specify the node ID that will receive focus when the user presses the "left" arrow key | `string` | — |
| next-focus-right | Manually specify the node id that receives focus when the user presses the "right" arrow key | `string` | — |
| __lynx_timing_flag | Custom timing flag | `string` | — |
| style | 根节点样式 | `string \| CSSProperties` | — |
| ios-background-shape-layer | We use CAShapeLayer to accelerate rendering of the component's backgrounds on iOS. | `boolean` | — |
| exposure-id | Specify whether the node needs exposure/un-exposure events | `string` | — |
| exposure-scene | Specify the scene of the node that needs exposure/un-exposure events | `string` | — |
| exposure-screen-margin-top | Specify the top extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-right | Specify the right extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-bottom | Specify the bottom extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-screen-margin-left | Specify the left extension value of the screen boundary referenced by the target node in the exposure detection task, which affects the viewport intersection judgment of the target node. Each node can have its own screen boundary scaling value | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-top | Specify the top boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-right | Specify the right boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-bottom | Specify the bottom boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-ui-margin-left | Specify the left boundary extension value of the target node itself in the exposure detection, which affects the viewport intersection judgment of the target node. Each node can have its own boundary extension value. Before using this feature, you also need to set `enable-exposure-ui-margin` for the current node. | ``${number}px` \| `${number}rpx`` | — |
| exposure-area | Specifies the viewport intersection ratio at which the target node can trigger an exposure event. An exposure event is triggered when the ratio is greater than this value, and an un-exposure event is triggered when the ratio is less than this value. By default, the exposure event is triggered as soon as the target node is visible. | ``${number}%`` | — |
| enable-exposure-ui-margin | Specifies whether the target node needs to extend the viewport intersection area for exposure detection. If set to true, the target node will be extended by the values specified in `exposure-ui-margin-top`, `exposure-ui-margin-right`, `exposure-ui-margin-bottom`, and `exposure-ui-margin-left`. The default value is `true` on Harmony | `boolean` | — |
| enable-exposure-ui-clip | Specify whether the exposure detection task takes into account the viewport clipping of the parent node. When set to true, nodes outside the parent node viewport cannot trigger exposure, and when set to false, nodes outside the parent node viewport can trigger exposure. | `boolean` | — |
| user-interaction-enabled | Specifies whether the target node and its child nodes can respond to Lynx touch events. This property does not affect platform gestures (such as scrolling of the `<scroll-view>`) | `boolean` | — |
| native-interaction-enabled | Specifies whether the target node and its child nodes can consume platform touch events. This property does not affect platform gestures (such as scrolling of the `<scroll-view>`). The default value is `true` on iOS and Harmony and `false` on Android. | `boolean` | — |
| block-native-event | Specifies whether the target node blocks platform gestures outside Lynx when it is on the event response chain, which can achieve an effect like blocking the platform swipe-back gesture. | `boolean` | — |
| block-native-event-areas | Specifies whether to block platform gestures outside Lynx when the target node is on the event response chain and the touch is within the specified area of the target node. This can achieve an effect similar to blocking the platform swipe-back gesture. The inner array is an array containing four numbers: x, y, width, and height, representing the position of the touch area within the target node. | `[`${number}px` \| `${number}%`, `${number}px` \| `${number}%`, `${number}px` \| `${number}%`, `${number}px` \| `${number}%`][]` | — |
| consume-slide-event | Specifies whether the platform gestures should respond when the target node is on the event response chain and a swipe occurs at a specific angle. This does not affect Lynx touch events and can be used to implement a front - end scroll container that consumes swipes in a specified direction. The inner array contains two numbers, start and end, representing the start and end angles respectively. | `[number, number][]` | — |
| event-through | Specifies whether the platform touch events should be dispatched to Lynx when the touch occurs on the target node. This can achieve an effect similar to displaying content without interaction. This property supports inheritance. This property can only ensure that Lynx does not consume platform touch events, but the parent view of LynxView may consume touch events, causing the penetration effect to fail. | `boolean` | — |
| enable-touch-pseudo-propagation | Specifies whether the target node supports the :active pseudo-class to continue bubbling up the event response chain when a touch event occurs. | `boolean` | — |
| hit-slop | Specify the touch event response hot zone of the target node without affecting platform gestures | ``${number}px` \| {top: `${number}px`, left: `${number}px`, right: `${number}px`, bottom: `${number}px`}` | — |
| ignore-focus | Specifies whether the target node should not抢占 focus when touched. By default, the node will抢占 focus when clicked, which can achieve an effect similar to preventing the keyboard from closing when clicking other areas. Additionally, it supports inheritance, meaning the default value of child nodes is the `ignore-focus` value of the parent node, and child nodes can override this value. | `boolean` | — |
| ios-enable-simultaneous-touch | Specifies whether to force the triggering of touch events when the target node is on the event response chain, which can solve the problem of touch events not being triggered on iOS | `boolean` | — |
| event-through-active-regions | Used in conjunction with `event-through` to specify the event penetration definition for the target node in specific areas. The inner array is in the form of [x, y, width, height], with units of px or %. The x/y positions are relative to the viewport coordinate system of the target node. | `[`${number}%` \| `${number}px`, `${number}%` \| `${number}px`, `${number}%` \| `${number}px`, `${number}%` \| `${number}px`][]` | — |
| children | 自定义内容 | `ReactNode` | — |
| ref | 组件实例引用 | `Ref<NodesRef>` | — |
| key | 稳定的数据标识 | `Key \| null \| undefined` | — |
| main-thread:ref | main-thread:ref 配置 | `Ref<MainThread.Element>` | — |
| main-thread:gesture | main-thread:gesture 配置 | `GestureKind` | — |
| bindbgload | bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| catchbgload | catchbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| capture-bindbgload | capture-bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| capture-catchbgload | capture-catchbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| global-bindbgload | global-bindbgload 配置 | `LynxEvent<T>['BGLoad']` | — |
| bindbgerror | bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| catchbgerror | catchbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| capture-bindbgerror | capture-bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| capture-catchbgerror | capture-catchbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| global-bindbgerror | global-bindbgerror 配置 | `LynxEvent<T>['BGError']` | — |
| bindtouchstart | bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| catchtouchstart | catchtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| capture-bindtouchstart | capture-bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| capture-catchtouchstart | capture-catchtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| global-bindtouchstart | global-bindtouchstart 配置 | `LynxEvent<T>['TouchStart']` | — |
| bindtouchmove | bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| catchtouchmove | catchtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| capture-bindtouchmove | capture-bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| capture-catchtouchmove | capture-catchtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| global-bindtouchmove | global-bindtouchmove 配置 | `LynxEvent<T>['TouchMove']` | — |
| bindtouchcancel | bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| catchtouchcancel | catchtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| capture-bindtouchcancel | capture-bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| capture-catchtouchcancel | capture-catchtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| global-bindtouchcancel | global-bindtouchcancel 配置 | `LynxEvent<T>['TouchCancel']` | — |
| bindtouchend | bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| catchtouchend | catchtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| capture-bindtouchend | capture-bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| capture-catchtouchend | capture-catchtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| global-bindtouchend | global-bindtouchend 配置 | `LynxEvent<T>['TouchEnd']` | — |
| bindlongpress | bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| catchlongpress | catchlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| capture-bindlongpress | capture-bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| capture-catchlongpress | capture-catchlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| global-bindlongpress | global-bindlongpress 配置 | `LynxEvent<T>['LongPress']` | — |
| bindtransitionstart | bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| catchtransitionstart | catchtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| capture-bindtransitionstart | capture-bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| capture-catchtransitionstart | capture-catchtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| global-bindtransitionstart | global-bindtransitionstart 配置 | `LynxEvent<T>['TransitionStart']` | — |
| bindtransitioncancel | bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| catchtransitioncancel | catchtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| capture-bindtransitioncancel | capture-bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| capture-catchtransitioncancel | capture-catchtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| global-bindtransitioncancel | global-bindtransitioncancel 配置 | `LynxEvent<T>['TransitionCancel']` | — |
| bindtransitionend | bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| catchtransitionend | catchtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| capture-bindtransitionend | capture-bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| capture-catchtransitionend | capture-catchtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| global-bindtransitionend | global-bindtransitionend 配置 | `LynxEvent<T>['TransitionEnd']` | — |
| bindanimationstart | bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| catchanimationstart | catchanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| capture-bindanimationstart | capture-bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| capture-catchanimationstart | capture-catchanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| global-bindanimationstart | global-bindanimationstart 配置 | `LynxEvent<T>['AnimationStart']` | — |
| bindanimationiteration | bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| catchanimationiteration | catchanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| capture-bindanimationiteration | capture-bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| capture-catchanimationiteration | capture-catchanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| global-bindanimationiteration | global-bindanimationiteration 配置 | `LynxEvent<T>['AnimationIteration']` | — |
| bindanimationcancel | bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| catchanimationcancel | catchanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| capture-bindanimationcancel | capture-bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| capture-catchanimationcancel | capture-catchanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| global-bindanimationcancel | global-bindanimationcancel 配置 | `LynxEvent<T>['AnimationCancel']` | — |
| bindanimationend | bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| catchanimationend | catchanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| capture-bindanimationend | capture-bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| capture-catchanimationend | capture-catchanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| global-bindanimationend | global-bindanimationend 配置 | `LynxEvent<T>['AnimationEnd']` | — |
| bindmousedown | bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| catchmousedown | catchmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| capture-bindmousedown | capture-bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| capture-catchmousedown | capture-catchmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| global-bindmousedown | global-bindmousedown 配置 | `LynxEvent<T>['MouseDown']` | — |
| bindmouseup | bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| catchmouseup | catchmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| capture-bindmouseup | capture-bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| capture-catchmouseup | capture-catchmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| global-bindmouseup | global-bindmouseup 配置 | `LynxEvent<T>['MouseUp']` | — |
| bindmousemove | bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| catchmousemove | catchmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| capture-bindmousemove | capture-bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| capture-catchmousemove | capture-catchmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| global-bindmousemove | global-bindmousemove 配置 | `LynxEvent<T>['MouseMove']` | — |
| bindmouseenter | bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| catchmouseenter | catchmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| capture-bindmouseenter | capture-bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| capture-catchmouseenter | capture-catchmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| global-bindmouseenter | global-bindmouseenter 配置 | `LynxEvent<T>['MouseEnter']` | — |
| bindmouseleave | bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| catchmouseleave | catchmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| capture-bindmouseleave | capture-bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| capture-catchmouseleave | capture-catchmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| global-bindmouseleave | global-bindmouseleave 配置 | `LynxEvent<T>['MouseLeave']` | — |
| bindmouseclick | bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| catchmouseclick | catchmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| capture-bindmouseclick | capture-bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| capture-catchmouseclick | capture-catchmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| global-bindmouseclick | global-bindmouseclick 配置 | `LynxEvent<T>['MouseClick']` | — |
| bindmousedblclick | bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| catchmousedblclick | catchmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| capture-bindmousedblclick | capture-bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| capture-catchmousedblclick | capture-catchmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| global-bindmousedblclick | global-bindmousedblclick 配置 | `LynxEvent<T>['MouseDblClick']` | — |
| bindmouselongpress | bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| catchmouselongpress | catchmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| capture-bindmouselongpress | capture-bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| capture-catchmouselongpress | capture-catchmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| global-bindmouselongpress | global-bindmouselongpress 配置 | `LynxEvent<T>['MouseLongPress']` | — |
| bindwheel | bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| catchwheel | catchwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| capture-bindwheel | capture-bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| capture-catchwheel | capture-catchwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| global-bindwheel | global-bindwheel 配置 | `LynxEvent<T>['Wheel']` | — |
| bindzoom | bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| catchzoom | catchzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| capture-bindzoom | capture-bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| capture-catchzoom | capture-catchzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| global-bindzoom | global-bindzoom 配置 | `LynxEvent<T>['Zoom']` | — |
| bindkeydown | bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| catchkeydown | catchkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| capture-bindkeydown | capture-bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| capture-catchkeydown | capture-catchkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| global-bindkeydown | global-bindkeydown 配置 | `LynxEvent<T>['KeyDown']` | — |
| bindkeyup | bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| catchkeyup | catchkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| capture-bindkeyup | capture-bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| capture-catchkeyup | capture-catchkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| global-bindkeyup | global-bindkeyup 配置 | `LynxEvent<T>['KeyUp']` | — |
| bindfocus | bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| catchfocus | catchfocus 配置 | `LynxEvent<T>['Focus']` | — |
| capture-bindfocus | capture-bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| capture-catchfocus | capture-catchfocus 配置 | `LynxEvent<T>['Focus']` | — |
| global-bindfocus | global-bindfocus 配置 | `LynxEvent<T>['Focus']` | — |
| bindblur | bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| catchblur | catchblur 配置 | `LynxEvent<T>['Blur']` | — |
| capture-bindblur | capture-bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| capture-catchblur | capture-catchblur 配置 | `LynxEvent<T>['Blur']` | — |
| global-bindblur | global-bindblur 配置 | `LynxEvent<T>['Blur']` | — |
| bindlayoutchange | bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| catchlayoutchange | catchlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| capture-bindlayoutchange | capture-bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| capture-catchlayoutchange | capture-catchlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| global-bindlayoutchange | global-bindlayoutchange 配置 | `LynxEvent<T>['LayoutChange']` | — |
| binduiappear | binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| catchuiappear | catchuiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| capture-binduiappear | capture-binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| capture-catchuiappear | capture-catchuiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| global-binduiappear | global-binduiappear 配置 | `LynxEvent<T>['UIAppear']` | — |
| binduidisappear | binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| catchuidisappear | catchuidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| capture-binduidisappear | capture-binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| capture-catchuidisappear | capture-catchuidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| global-binduidisappear | global-binduidisappear 配置 | `LynxEvent<T>['UIDisappear']` | — |
| bindaccessibilityaction | bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| catchaccessibilityaction | catchaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| capture-bindaccessibilityaction | capture-bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| capture-catchaccessibilityaction | capture-catchaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| global-bindaccessibilityaction | global-bindaccessibilityaction 配置 | `LynxEvent<T>['AccessibilityAction']` | — |
| bindtap | bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| catchtap | catchtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| capture-bindtap | capture-bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| capture-catchtap | capture-catchtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| global-bindtap | global-bindtap 配置 | `LynxBindCatchEvent<T>['Tap']` | — |
| bindlongtap | bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| catchlongtap | catchlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| capture-bindlongtap | capture-bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| capture-catchlongtap | capture-catchlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| global-bindlongtap | global-bindlongtap 配置 | `LynxBindCatchEvent<T>['LongTap']` | — |
| main-thread:bindbgload | main-thread:bindbgload 配置 | `any` | — |
| main-thread:catchbgload | main-thread:catchbgload 配置 | `any` | — |
| main-thread:capture-bindbgload | main-thread:capture-bindbgload 配置 | `any` | — |
| main-thread:capture-catchbgload | main-thread:capture-catchbgload 配置 | `any` | — |
| main-thread:global-bindbgload | main-thread:global-bindbgload 配置 | `any` | — |
| main-thread:bindbgerror | main-thread:bindbgerror 配置 | `any` | — |
| main-thread:catchbgerror | main-thread:catchbgerror 配置 | `any` | — |
| main-thread:capture-bindbgerror | main-thread:capture-bindbgerror 配置 | `any` | — |
| main-thread:capture-catchbgerror | main-thread:capture-catchbgerror 配置 | `any` | — |
| main-thread:global-bindbgerror | main-thread:global-bindbgerror 配置 | `any` | — |
| main-thread:bindtouchstart | main-thread:bindtouchstart 配置 | `any` | — |
| main-thread:catchtouchstart | main-thread:catchtouchstart 配置 | `any` | — |
| main-thread:capture-bindtouchstart | main-thread:capture-bindtouchstart 配置 | `any` | — |
| main-thread:capture-catchtouchstart | main-thread:capture-catchtouchstart 配置 | `any` | — |
| main-thread:global-bindtouchstart | main-thread:global-bindtouchstart 配置 | `any` | — |
| main-thread:bindtouchmove | main-thread:bindtouchmove 配置 | `any` | — |
| main-thread:catchtouchmove | main-thread:catchtouchmove 配置 | `any` | — |
| main-thread:capture-bindtouchmove | main-thread:capture-bindtouchmove 配置 | `any` | — |
| main-thread:capture-catchtouchmove | main-thread:capture-catchtouchmove 配置 | `any` | — |
| main-thread:global-bindtouchmove | main-thread:global-bindtouchmove 配置 | `any` | — |
| main-thread:bindtouchcancel | main-thread:bindtouchcancel 配置 | `any` | — |
| main-thread:catchtouchcancel | main-thread:catchtouchcancel 配置 | `any` | — |
| main-thread:capture-bindtouchcancel | main-thread:capture-bindtouchcancel 配置 | `any` | — |
| main-thread:capture-catchtouchcancel | main-thread:capture-catchtouchcancel 配置 | `any` | — |
| main-thread:global-bindtouchcancel | main-thread:global-bindtouchcancel 配置 | `any` | — |
| main-thread:bindtouchend | main-thread:bindtouchend 配置 | `any` | — |
| main-thread:catchtouchend | main-thread:catchtouchend 配置 | `any` | — |
| main-thread:capture-bindtouchend | main-thread:capture-bindtouchend 配置 | `any` | — |
| main-thread:capture-catchtouchend | main-thread:capture-catchtouchend 配置 | `any` | — |
| main-thread:global-bindtouchend | main-thread:global-bindtouchend 配置 | `any` | — |
| main-thread:bindlongpress | main-thread:bindlongpress 配置 | `any` | — |
| main-thread:catchlongpress | main-thread:catchlongpress 配置 | `any` | — |
| main-thread:capture-bindlongpress | main-thread:capture-bindlongpress 配置 | `any` | — |
| main-thread:capture-catchlongpress | main-thread:capture-catchlongpress 配置 | `any` | — |
| main-thread:global-bindlongpress | main-thread:global-bindlongpress 配置 | `any` | — |
| main-thread:bindtransitionstart | main-thread:bindtransitionstart 配置 | `any` | — |
| main-thread:catchtransitionstart | main-thread:catchtransitionstart 配置 | `any` | — |
| main-thread:capture-bindtransitionstart | main-thread:capture-bindtransitionstart 配置 | `any` | — |
| main-thread:capture-catchtransitionstart | main-thread:capture-catchtransitionstart 配置 | `any` | — |
| main-thread:global-bindtransitionstart | main-thread:global-bindtransitionstart 配置 | `any` | — |
| main-thread:bindtransitioncancel | main-thread:bindtransitioncancel 配置 | `any` | — |
| main-thread:catchtransitioncancel | main-thread:catchtransitioncancel 配置 | `any` | — |
| main-thread:capture-bindtransitioncancel | main-thread:capture-bindtransitioncancel 配置 | `any` | — |
| main-thread:capture-catchtransitioncancel | main-thread:capture-catchtransitioncancel 配置 | `any` | — |
| main-thread:global-bindtransitioncancel | main-thread:global-bindtransitioncancel 配置 | `any` | — |
| main-thread:bindtransitionend | main-thread:bindtransitionend 配置 | `any` | — |
| main-thread:catchtransitionend | main-thread:catchtransitionend 配置 | `any` | — |
| main-thread:capture-bindtransitionend | main-thread:capture-bindtransitionend 配置 | `any` | — |
| main-thread:capture-catchtransitionend | main-thread:capture-catchtransitionend 配置 | `any` | — |
| main-thread:global-bindtransitionend | main-thread:global-bindtransitionend 配置 | `any` | — |
| main-thread:bindanimationstart | main-thread:bindanimationstart 配置 | `any` | — |
| main-thread:catchanimationstart | main-thread:catchanimationstart 配置 | `any` | — |
| main-thread:capture-bindanimationstart | main-thread:capture-bindanimationstart 配置 | `any` | — |
| main-thread:capture-catchanimationstart | main-thread:capture-catchanimationstart 配置 | `any` | — |
| main-thread:global-bindanimationstart | main-thread:global-bindanimationstart 配置 | `any` | — |
| main-thread:bindanimationiteration | main-thread:bindanimationiteration 配置 | `any` | — |
| main-thread:catchanimationiteration | main-thread:catchanimationiteration 配置 | `any` | — |
| main-thread:capture-bindanimationiteration | main-thread:capture-bindanimationiteration 配置 | `any` | — |
| main-thread:capture-catchanimationiteration | main-thread:capture-catchanimationiteration 配置 | `any` | — |
| main-thread:global-bindanimationiteration | main-thread:global-bindanimationiteration 配置 | `any` | — |
| main-thread:bindanimationcancel | main-thread:bindanimationcancel 配置 | `any` | — |
| main-thread:catchanimationcancel | main-thread:catchanimationcancel 配置 | `any` | — |
| main-thread:capture-bindanimationcancel | main-thread:capture-bindanimationcancel 配置 | `any` | — |
| main-thread:capture-catchanimationcancel | main-thread:capture-catchanimationcancel 配置 | `any` | — |
| main-thread:global-bindanimationcancel | main-thread:global-bindanimationcancel 配置 | `any` | — |
| main-thread:bindanimationend | main-thread:bindanimationend 配置 | `any` | — |
| main-thread:catchanimationend | main-thread:catchanimationend 配置 | `any` | — |
| main-thread:capture-bindanimationend | main-thread:capture-bindanimationend 配置 | `any` | — |
| main-thread:capture-catchanimationend | main-thread:capture-catchanimationend 配置 | `any` | — |
| main-thread:global-bindanimationend | main-thread:global-bindanimationend 配置 | `any` | — |
| main-thread:bindmousedown | main-thread:bindmousedown 配置 | `any` | — |
| main-thread:catchmousedown | main-thread:catchmousedown 配置 | `any` | — |
| main-thread:capture-bindmousedown | main-thread:capture-bindmousedown 配置 | `any` | — |
| main-thread:capture-catchmousedown | main-thread:capture-catchmousedown 配置 | `any` | — |
| main-thread:global-bindmousedown | main-thread:global-bindmousedown 配置 | `any` | — |
| main-thread:bindmouseup | main-thread:bindmouseup 配置 | `any` | — |
| main-thread:catchmouseup | main-thread:catchmouseup 配置 | `any` | — |
| main-thread:capture-bindmouseup | main-thread:capture-bindmouseup 配置 | `any` | — |
| main-thread:capture-catchmouseup | main-thread:capture-catchmouseup 配置 | `any` | — |
| main-thread:global-bindmouseup | main-thread:global-bindmouseup 配置 | `any` | — |
| main-thread:bindmousemove | main-thread:bindmousemove 配置 | `any` | — |
| main-thread:catchmousemove | main-thread:catchmousemove 配置 | `any` | — |
| main-thread:capture-bindmousemove | main-thread:capture-bindmousemove 配置 | `any` | — |
| main-thread:capture-catchmousemove | main-thread:capture-catchmousemove 配置 | `any` | — |
| main-thread:global-bindmousemove | main-thread:global-bindmousemove 配置 | `any` | — |
| main-thread:bindmouseenter | main-thread:bindmouseenter 配置 | `any` | — |
| main-thread:catchmouseenter | main-thread:catchmouseenter 配置 | `any` | — |
| main-thread:capture-bindmouseenter | main-thread:capture-bindmouseenter 配置 | `any` | — |
| main-thread:capture-catchmouseenter | main-thread:capture-catchmouseenter 配置 | `any` | — |
| main-thread:global-bindmouseenter | main-thread:global-bindmouseenter 配置 | `any` | — |
| main-thread:bindmouseleave | main-thread:bindmouseleave 配置 | `any` | — |
| main-thread:catchmouseleave | main-thread:catchmouseleave 配置 | `any` | — |
| main-thread:capture-bindmouseleave | main-thread:capture-bindmouseleave 配置 | `any` | — |
| main-thread:capture-catchmouseleave | main-thread:capture-catchmouseleave 配置 | `any` | — |
| main-thread:global-bindmouseleave | main-thread:global-bindmouseleave 配置 | `any` | — |
| main-thread:bindmouseclick | main-thread:bindmouseclick 配置 | `any` | — |
| main-thread:catchmouseclick | main-thread:catchmouseclick 配置 | `any` | — |
| main-thread:capture-bindmouseclick | main-thread:capture-bindmouseclick 配置 | `any` | — |
| main-thread:capture-catchmouseclick | main-thread:capture-catchmouseclick 配置 | `any` | — |
| main-thread:global-bindmouseclick | main-thread:global-bindmouseclick 配置 | `any` | — |
| main-thread:bindmousedblclick | main-thread:bindmousedblclick 配置 | `any` | — |
| main-thread:catchmousedblclick | main-thread:catchmousedblclick 配置 | `any` | — |
| main-thread:capture-bindmousedblclick | main-thread:capture-bindmousedblclick 配置 | `any` | — |
| main-thread:capture-catchmousedblclick | main-thread:capture-catchmousedblclick 配置 | `any` | — |
| main-thread:global-bindmousedblclick | main-thread:global-bindmousedblclick 配置 | `any` | — |
| main-thread:bindmouselongpress | main-thread:bindmouselongpress 配置 | `any` | — |
| main-thread:catchmouselongpress | main-thread:catchmouselongpress 配置 | `any` | — |
| main-thread:capture-bindmouselongpress | main-thread:capture-bindmouselongpress 配置 | `any` | — |
| main-thread:capture-catchmouselongpress | main-thread:capture-catchmouselongpress 配置 | `any` | — |
| main-thread:global-bindmouselongpress | main-thread:global-bindmouselongpress 配置 | `any` | — |
| main-thread:bindwheel | main-thread:bindwheel 配置 | `any` | — |
| main-thread:catchwheel | main-thread:catchwheel 配置 | `any` | — |
| main-thread:capture-bindwheel | main-thread:capture-bindwheel 配置 | `any` | — |
| main-thread:capture-catchwheel | main-thread:capture-catchwheel 配置 | `any` | — |
| main-thread:global-bindwheel | main-thread:global-bindwheel 配置 | `any` | — |
| main-thread:bindzoom | main-thread:bindzoom 配置 | `any` | — |
| main-thread:catchzoom | main-thread:catchzoom 配置 | `any` | — |
| main-thread:capture-bindzoom | main-thread:capture-bindzoom 配置 | `any` | — |
| main-thread:capture-catchzoom | main-thread:capture-catchzoom 配置 | `any` | — |
| main-thread:global-bindzoom | main-thread:global-bindzoom 配置 | `any` | — |
| main-thread:bindkeydown | main-thread:bindkeydown 配置 | `any` | — |
| main-thread:catchkeydown | main-thread:catchkeydown 配置 | `any` | — |
| main-thread:capture-bindkeydown | main-thread:capture-bindkeydown 配置 | `any` | — |
| main-thread:capture-catchkeydown | main-thread:capture-catchkeydown 配置 | `any` | — |
| main-thread:global-bindkeydown | main-thread:global-bindkeydown 配置 | `any` | — |
| main-thread:bindkeyup | main-thread:bindkeyup 配置 | `any` | — |
| main-thread:catchkeyup | main-thread:catchkeyup 配置 | `any` | — |
| main-thread:capture-bindkeyup | main-thread:capture-bindkeyup 配置 | `any` | — |
| main-thread:capture-catchkeyup | main-thread:capture-catchkeyup 配置 | `any` | — |
| main-thread:global-bindkeyup | main-thread:global-bindkeyup 配置 | `any` | — |
| main-thread:bindfocus | main-thread:bindfocus 配置 | `any` | — |
| main-thread:catchfocus | main-thread:catchfocus 配置 | `any` | — |
| main-thread:capture-bindfocus | main-thread:capture-bindfocus 配置 | `any` | — |
| main-thread:capture-catchfocus | main-thread:capture-catchfocus 配置 | `any` | — |
| main-thread:global-bindfocus | main-thread:global-bindfocus 配置 | `any` | — |
| main-thread:bindblur | main-thread:bindblur 配置 | `any` | — |
| main-thread:catchblur | main-thread:catchblur 配置 | `any` | — |
| main-thread:capture-bindblur | main-thread:capture-bindblur 配置 | `any` | — |
| main-thread:capture-catchblur | main-thread:capture-catchblur 配置 | `any` | — |
| main-thread:global-bindblur | main-thread:global-bindblur 配置 | `any` | — |
| main-thread:bindlayoutchange | main-thread:bindlayoutchange 配置 | `any` | — |
| main-thread:catchlayoutchange | main-thread:catchlayoutchange 配置 | `any` | — |
| main-thread:capture-bindlayoutchange | main-thread:capture-bindlayoutchange 配置 | `any` | — |
| main-thread:capture-catchlayoutchange | main-thread:capture-catchlayoutchange 配置 | `any` | — |
| main-thread:global-bindlayoutchange | main-thread:global-bindlayoutchange 配置 | `any` | — |
| main-thread:binduiappear | main-thread:binduiappear 配置 | `any` | — |
| main-thread:catchuiappear | main-thread:catchuiappear 配置 | `any` | — |
| main-thread:capture-binduiappear | main-thread:capture-binduiappear 配置 | `any` | — |
| main-thread:capture-catchuiappear | main-thread:capture-catchuiappear 配置 | `any` | — |
| main-thread:global-binduiappear | main-thread:global-binduiappear 配置 | `any` | — |
| main-thread:binduidisappear | main-thread:binduidisappear 配置 | `any` | — |
| main-thread:catchuidisappear | main-thread:catchuidisappear 配置 | `any` | — |
| main-thread:capture-binduidisappear | main-thread:capture-binduidisappear 配置 | `any` | — |
| main-thread:capture-catchuidisappear | main-thread:capture-catchuidisappear 配置 | `any` | — |
| main-thread:global-binduidisappear | main-thread:global-binduidisappear 配置 | `any` | — |
| main-thread:bindaccessibilityaction | main-thread:bindaccessibilityaction 配置 | `any` | — |
| main-thread:catchaccessibilityaction | main-thread:catchaccessibilityaction 配置 | `any` | — |
| main-thread:capture-bindaccessibilityaction | main-thread:capture-bindaccessibilityaction 配置 | `any` | — |
| main-thread:capture-catchaccessibilityaction | main-thread:capture-catchaccessibilityaction 配置 | `any` | — |
| main-thread:global-bindaccessibilityaction | main-thread:global-bindaccessibilityaction 配置 | `any` | — |
| main-thread:bindtap | main-thread:bindtap 配置 | `any` | — |
| main-thread:catchtap | main-thread:catchtap 配置 | `any` | — |
| main-thread:capture-bindtap | main-thread:capture-bindtap 配置 | `any` | — |
| main-thread:capture-catchtap | main-thread:capture-catchtap 配置 | `any` | — |
| main-thread:global-bindtap | main-thread:global-bindtap 配置 | `any` | — |
| main-thread:bindlongtap | main-thread:bindlongtap 配置 | `any` | — |
| main-thread:catchlongtap | main-thread:catchlongtap 配置 | `any` | — |
| main-thread:capture-bindlongtap | main-thread:capture-bindlongtap 配置 | `any` | — |
| main-thread:capture-catchlongtap | main-thread:capture-catchlongtap 配置 | `any` | — |
| main-thread:global-bindlongtap | main-thread:global-bindlongtap 配置 | `any` | — |
| map-config | map-config 配置 | `string` | 必填 |
| bindmapevent | bindmapevent 配置 | `(event: { detail: MapSignal }) => void` | — |

### MapPickerRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值；传入后由调用方更新 | `MapPlace \| null` | — |
| defaultValue | 非受控模式的初始值 | `MapPlace \| null` | — |
| requestLocation | 获取真实 GCJ-02 定位；返回取消函数，在页面隐藏或卸载时调用。 | `( receive: (result: MapPickerLocationReply) => void, ) => (() => void) \| void` | 必填 |
| locationTimeout | 获取定位回包的总时限，包含重试，默认 20000 毫秒。设为 0 时由定位宿主处理超时。 | `number` | — |
| maxLocationAccuracy | 可接受的定位精度上限，单位米，默认 100。 | `number` | — |
| maxLocationAge | 可接受的定位结果最大年龄，单位毫秒，默认 60000。 | `number` | — |
| locationRetryCount | 定位结果过期或精度不达标时的重试次数，0–3，默认 1。 | `number` | — |
| hideSearch | 隐藏搜索框，不占位；仍可拖动选址、查询附近地点。默认 false。 | `boolean` | — |
| showLocationInfo | 显示定位精度及质量说明，默认 true；不影响定位质量校验。 | `boolean` | — |
| showSearchCenterHint | 无设备定位、按地图中心搜索时显示说明，默认 true。 | `boolean` | — |
| searchRadius | 关键词搜索半径，单位米，默认 10000，受 maxSearchRadius 限制。 | `number` | — |
| nearbyRadius | 附近地点半径，单位米，默认 1500，受 maxSearchRadius 限制。 | `number` | — |
| maxSearchRadius | 所有地点查询的半径上限，单位米，100–10000，默认 10000。 | `number` | — |
| defaultCenter | 首次定位完成前的底图中心，不作为真实定位或确认结果。 | `MapCoordinate` | — |
| searchCenter | 无设备定位时可按此 GCJ-02 中心搜索；不作为真实位置。 | `MapCoordinate` | — |
| queryTimeout | 地点查询/逆地理总时限（毫秒），默认 25000。 | `number` | — |
| pageSize | 每页条数 | `number` | — |
| active | 当前步骤或激活状态 | `boolean` | — |
| variant | 外观变体 | `"picker" \| "location"` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| dark | dark 配置 | `boolean` | — |
| statusBarHeight | statusBarHeight 配置 | `number` | — |
| safeAreaBottom | 底部安全区高度 | `number` | — |
| panelZIndex | 浮动面板层级，默认 10；嵌入弹层时应高于外层遮罩。 | `number` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapLocationRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| value | 当前值；传入后由调用方更新 | `MapPlace \| null` | 必填 |
| active | 当前步骤或激活状态 | `boolean` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| dark | dark 配置 | `boolean` | — |
| zoom | 首次展示或消费方替换位置时的缩放级别，默认 16.7。 | `number` | — |
| showDimensionControl | 显示 2D/3D 切换按钮，默认 true；首次展示为 2D，仅切换视角。 | `boolean` | — |
| statusBarHeight | statusBarHeight 配置 | `number` | — |
| safeAreaBottom | 底部安全区高度 | `number` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| MapViewFrame | ViewPartProps |
| MapViewFallback | TextPartProps |
| MapLocationFrame | ViewPartProps |
| MapLocationStage | ViewPartProps |
| MapLocationControl | ViewPartProps |
| MapLocationAddress | ViewPartProps |
| MapLocationName | TextPartProps |
| MapLocationDetail | TextPartProps |
| MapLocationStatus | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| MapView.onReady | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onRegionChange | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onSelect | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onMarkerTap | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onMarkerDragEnd | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onError | 发生错误时触发 | (event: MapErrorSignal) => void |
| MapView.onAddress | 对应操作发生时触发 | (event: MapAddressSignal) => void |
| MapView.onPlaces | 对应操作发生时触发 | (event: MapPlacesSignal) => void |
| MapPicker.onChange | 值发生变化时触发 | (event: { place: MapPlace }) => void |
| MapPicker.onConfirm | 确认选择时触发 | (event: { place: MapPlace; location?: MapPickerLocation; }) => void |
| MapPicker.onCancel | 取消操作时触发 | () => void |
| MapLocation.onBack | 对应操作发生时触发 | () => void |
| MapLocation.onError | 发生错误时触发 | (event: MapErrorSignal) => void |
| MapViewRoot.onReady | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onRegionChange | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onSelect | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onMarkerTap | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onMarkerDragEnd | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onError | 发生错误时触发 | (event: MapErrorSignal) => void |
| MapViewRoot.onAddress | 对应操作发生时触发 | (event: MapAddressSignal) => void |
| MapViewRoot.onPlaces | 对应操作发生时触发 | (event: MapPlacesSignal) => void |
| MapPickerRoot.onChange | 值发生变化时触发 | (event: { place: MapPlace }) => void |
| MapPickerRoot.onConfirm | 确认选择时触发 | (event: { place: MapPlace; location?: MapPickerLocation; }) => void |
| MapPickerRoot.onCancel | 取消操作时触发 | () => void |
| MapLocationRoot.onBack | 对应操作发生时触发 | () => void |
| MapLocationRoot.onError | 发生错误时触发 | (event: MapErrorSignal) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| MapViewRoot.render | 自定义区域内容 | (state: { mode: ElementBackend; config: string; handleEvent: (event: { detail: MapSignal }) => void }) => import('@lynx-js/react').ReactNode |
| MapViewSurface.children | 自定义内容 | ReactNode |
| MapPickerRoot.render | 自定义区域内容 | (state: MapPickerRootState) => ReactNode |
| MapLocationRoot.render | 自定义区域内容 | (state: MapLocationRootState) => ReactNode |

## 数据类型

```tsx
export type MapCoordinate = { latitude: number; longitude: number };

export type MapMarker = MapCoordinate & {
  id: string;
  title?: string;
  draggable?: boolean;
};

export type MapQuery = {
  id: number;
  center: MapCoordinate;
  keyword?: string;
  /** 页码从 1 开始，每页最多 30 条。 */
  page?: number;
  pageSize?: number;
  /** 搜索半径，单位米，默认 1500；受 maxSearchRadius 限制。 */
  radius?: number;
};

export type MapReverseQuery = { id: number; center: MapCoordinate };

export type MapPositionSignal = MapCoordinate & {
  type: 'ready' | 'regionchange' | 'select' | 'markertap' | 'markerdragend';
  zoom: number;
  markerId?: string;
  source?: string;
};

export type MapErrorSignal = { type: 'error'; message: string };

export type MapAddressSignal = {
  type: 'address';
  requestId: number;
  center: MapCoordinate;
  result?: MapAddressResult;
  message?: string;
};

export type MapPlacesSignal = {
  type: 'places';
  requestId: number;
  places: MapPlace[];
  message?: string;
  page?: number;
  total?: number;
  hasMore?: boolean;
};

export type MapPlace = MapCoordinate & {
  id: string;
  name: string;
  address: string;
  distance?: number;
  coordinateSystem?: 'gcj02';
  source?: MapSelectionSource;
  poiId?: string;
  poiCoordinate?: MapCoordinate;
  addressComponents?: MapAddressComponents;
  matchBasis?:
    | 'building-area'
    | 'building-name'
    | 'nearby-building'
    | 'site-area'
    | 'poi'
    | 'address'
    | 'coordinate';
};

export type MapPickerLocationReply = {
  data?: MapPickerLocation;
  error?: string;
};
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

### CSS 变量

以下变量可通过 ConfigProvider 的 themeVars 覆盖，未设置时使用当前主题与组件的默认样式。

| 变量 | 作用范围 |
| --- | --- |
| `--cso-ui-body-l-font-weight` | 共享主题 |
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-18` | 共享主题 |
| `--cso-ui-font-secondary` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-22` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-length-26` | 共享主题 |
| `--cso-ui-length-32` | 共享主题 |
| `--cso-ui-length-44` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-subtitle-m-font-size` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |
| `--cso-ui-text-regular` | 共享主题 |

## 源代码

[MapView 组件源码](./sources/map/MapView.tsx.txt) · [MapPicker 组件源码](./sources/map/MapPicker.tsx.txt) · [MapLocation 组件源码](./sources/map/MapLocation.tsx.txt) · [MapViewRoot 组件源码](./sources/map/MapView.tsx.txt) · [MapViewSurface 组件源码](./sources/map/MapView.tsx.txt) · [MapViewFrame 组件源码](./sources/map/MapView.tsx.txt) · [MapViewFallback 组件源码](./sources/map/MapView.tsx.txt) · [MapPickerRoot 组件源码](./sources/map/MapPicker.tsx.txt) · [MapLocationRoot 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationFrame 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationStage 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationControl 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationAddress 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationName 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationDetail 组件源码](./sources/map/MapLocation.tsx.txt) · [MapLocationStatus 组件源码](./sources/map/MapLocation.tsx.txt) · [示例源码](./sources/map/demo.tsx.txt) · [文档源码](./sources/map/docs.md.txt)
