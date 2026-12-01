# MapView 原生地图

页面内地图，原生使用高德，H5 使用 高德 JSAPI 2.0。统一 GCJ-02 坐标，支持标记、拖动选址、地图手势、倾斜视角及地点查询。

```tsx
import { MapView } from '@daisu-ui/ui';
import { MapViewRoot, MapViewSurface, MapViewFrame, MapViewFallback } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 原生地图

默认 mode=auto，组件通过 SystemInfo.platform 和 initData.nativeElements 自行选择后端，业务不需要逐页判断平台。原生先注册 daisu-map 并声明能力；H5 入口调用 registerDaisuWebComponents。可用 native/browser/none 显式覆盖。高德 Key、隐私同意和 SDK 生命周期由宿主提供；H5 需要 Web端（JS API）的 Key 和 securityJsCode 或 serviceHost，不能复用原生 Key；底图与地点搜索统一使用高德，3D 建筑取决于数据覆盖。Demo 的地图选址与位置详情复用 FloatingPanel；不自动获取用户位置。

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
| zoom | zoom 配置 | `number` | — |
| markers | markers 配置 | `readonly MapMarker[]` | — |
| selectable | selectable 配置 | `boolean` | — |
| gestures | gestures 配置 | `boolean` | — |
| dark | dark 配置 | `boolean` | — |
| pitch | pitch 配置 | `number` | — |
| bearing | bearing 配置 | `number` | — |
| query | query 配置 | `MapQuery` | — |
| mode | 展示或格式化模式 | `ElementMode` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### MapViewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| center | 标题与内容是否垂直居中 | `MapCoordinate` | — |
| zoom | zoom 配置 | `number` | — |
| markers | markers 配置 | `readonly MapMarker[]` | — |
| selectable | selectable 配置 | `boolean` | — |
| gestures | gestures 配置 | `boolean` | — |
| dark | dark 配置 | `boolean` | — |
| pitch | pitch 配置 | `number` | — |
| bearing | bearing 配置 | `number` | — |
| query | query 配置 | `MapQuery` | — |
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

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| MapViewFrame | ViewPartProps |
| MapViewFallback | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| MapView.onReady | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onRegionChange | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onSelect | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onMarkerTap | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onMarkerDragEnd | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapView.onError | 发生错误时触发 | (event: MapErrorSignal) => void |
| MapView.onPlaces | 对应操作发生时触发 | (event: MapPlacesSignal) => void |
| MapViewRoot.onReady | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onRegionChange | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onSelect | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onMarkerTap | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onMarkerDragEnd | 对应操作发生时触发 | (event: MapPositionSignal) => void |
| MapViewRoot.onError | 发生错误时触发 | (event: MapErrorSignal) => void |
| MapViewRoot.onPlaces | 对应操作发生时触发 | (event: MapPlacesSignal) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| MapViewRoot.render | 自定义区域内容 | (state: { mode: ElementBackend; config: string; handleEvent: (event: { detail: MapSignal }) => void }) => import('@lynx-js/react').ReactNode |
| MapViewSurface.children | 自定义内容 | ReactNode |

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
  radius?: number;
};

export type MapPositionSignal = MapCoordinate & {
  type: 'ready' | 'regionchange' | 'select' | 'markertap' | 'markerdragend';
  zoom: number;
  markerId?: string;
  source?: string;
};

export type MapErrorSignal = { type: 'error'; message: string };

export type MapPlacesSignal = {
  type: 'places';
  requestId: number;
  places: MapPlace[];
  message?: string;
};

export type MapSignal = MapPositionSignal | MapErrorSignal | MapPlacesSignal;
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

## 源代码

[MapView 组件源码](./sources/map/MapView.tsx.txt) · [MapViewRoot 组件源码](./sources/map/MapView.tsx.txt) · [MapViewSurface 组件源码](./sources/map/MapView.tsx.txt) · [MapViewFrame 组件源码](./sources/map/MapView.tsx.txt) · [MapViewFallback 组件源码](./sources/map/MapView.tsx.txt) · [示例源码](./sources/map/demo.tsx.txt) · [文档源码](./sources/map/docs.md.txt)
