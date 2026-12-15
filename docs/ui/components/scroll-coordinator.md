# ScrollCoordinator 协调滚动

协调可折叠页头、固定工具栏与下方的纵向滚动区域。原生端复用 Lynx ScrollCoordinator。H5 固定页头和工具栏，保留槽内滚动。

```tsx
import { ScrollCoordinator } from '@daisu-ui/ui';
```

## 基础用法

### 页头折叠与列表滚动

为容器提供确定的高度。toolbar 固定在顶部，headers 随滚动折叠，slot 接收一个纵向滚动容器。使用原生 scroll-view 时开启 enable-new-nested。原生宿主需注册 scroll-coordinator 系列元素。原生 ref 可展开或折叠页头，onOffsetChange 提供偏移。H5 保留三个区域和槽内滚动，原生折叠、刷新、偏移回调和 ref 方法仅在原生端生效。

```tsx
import { Text, Cell } from '@daisu-ui/ui';

<ScrollCoordinator
  style={{ height: '360px' }}
  toolbar={
    <view style={{ padding: '12px' }}>
      <Text text="活动记录" />
    </view>
  }
  headers={
    <view style={{ height: '140px', padding: '16px' }}>
      <Text text="本月活动" typography="Title_S" />
    </view>
  }
  slot={
    <scroll-view
      scroll-y
      scroll-orientation="vertical"
      enable-new-nested
      style={{ flex: 1, zIndex: 0 }}
    >
      {Array.from({ length: 20 }, (_, index) => (
        <Cell key={index} title={`拜访记录 ${index + 1}`} />
      ))}
    </scroll-view>
  }
/>
```

## Attributes 属性

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| id | Optional native coordinator ID. Imperative methods use instance-local node refs. | `string` | — |
| headers | Collapsible header content. | `ReactNode` | — |
| toolbar | Persistent toolbar. Its height is subtracted from the header's collapse range. | `ReactNode` | — |
| slot | Content below the header, typically a vertical List, ScrollView, or ViewPager of lists. | `ReactNode` | — |
| refreshOptions | Configure outer native refresh. Enabled outer refresh takes precedence over refreshInSlot. Providing an options object mounts the refresh wrapper, even while enableRefresh is false. className and style apply to this wrapper; otherwise they apply to the native coordinator. No implementation mode is required. | `false \| ScrollCoordinatorRefreshOptions` | — |
| bounces | Enable bounce on supported platforms. Outer refresh always enables it unless popupOptions disables it. | `boolean` | — |
| enableScroll | Enable vertical coordinator scrolling. | `boolean` | — |
| headerOverSlot | Place the overflowing header above the slot. | `boolean` | — |
| refreshInSlot | Use independent refresh elements inside the slot. Each nested refresh must finish its own refresh through its ref; finishRefresh only affects the outer wrapper. | `boolean` | — |
| scrollBarEnable | Show the coordinator scrollbar on supported platforms. | `boolean` | — |
| granularity | Offset event granularity as a fraction of the collapse range. Also sets the sticky threshold. | `number` | — |
| popupOptions | Native host popup integration for hosts that support half-to-full-screen expansion. | `{ /** * Name identifying the coordinator to the native popup container. * @Android * @iOS */ name: string; /** * Enable native popup coordination and disable bounce. * @Android * @iOS */ enableHalfToFullScreen: boolean; }` | — |
| scrollWithNative | Participate as a nested scrolling child of a native Android container. | `boolean` | — |
| main-thread:gesture | Native gesture attached to the coordinator. | `BaseGesture` | — |
| coordinatorProps | Native properties passed explicitly to the coordinator. Managed properties take precedence. | `Omit<NativeScrollCoordinatorProps, 'ref' \| 'children' \| 'id' \| 'style' \| 'className'>` | — |
| main-thread:onOffsetChange | Header offset callback on the main thread. Pass a function with the 'main thread' directive. | `(event: ScrollCoordinatorOffset) => void` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| onOffsetChange | Header offset and total collapse range, in px. | (event: ScrollCoordinatorOffset) => void |
| onSticky | Called once when the header reaches the sticky threshold. | () => void |
| onLeaveSticky | Called once when the header leaves the sticky threshold. | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| headers | Collapsible header content. | ReactNode |
| toolbar | Persistent toolbar. Its height is subtracted from the header's collapse range. | ReactNode |
| slot | Content below the header, typically a vertical List, ScrollView, or ViewPager of lists. | ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| startRefresh | Start the outer refresh through its native node. Requires enableRefresh. onStartRefresh reports triggeredBy: 'startRefresh'. Does not control slot refresh instances. | () => void |
| finishRefresh | End the outer refresh, including after a failed request. An existing refresh can still finish after enableRefresh becomes false. Does not reset list offsets. | () => void |
| scrollToTop | Expand the header. Does not reset the nested list's own scroll position. | (animated: boolean, success?: (result: unknown) => void, fail?: (result: unknown) => void) => void |
| scrollToSticky | Collapse the header to its sticky position. | (animated: boolean, success?: (result: unknown) => void, fail?: (result: unknown) => void) => void |
| scrollTo | Set the header offset. The native coordinator clamps it to the scrollable range. | (offset: `${number}px` \| `${number}rpx`, animated: boolean, success?: (result: unknown) => void, fail?: (result: unknown) => void) => void |
| scrollIntoView | Scroll to an element inside headers, measured relative to this instance's header. | (id: string, animated: boolean, success?: (result: unknown) => void, fail?: (result: unknown) => void) => void |

## 数据类型

```tsx
export interface ScrollCoordinatorRefreshOptions {
  /**
   * Allow pull gestures and startRefresh() to start the outer refresh.
   * Toggle this flag to preserve the mounted content and its scroll position.
   * @Android
   * @iOS
   */
  enableRefresh: boolean;
  /**
   * Refresh header content. Give it a nonzero height to define the pull threshold.
   * Keep its dimensions stable while refreshing to avoid resetting the native header position.
   * @Android
   * @iOS
   */
  headerContent: ReactNode;
  /**
   * Start loading data. Always call ref.finishRefresh() when the request settles.
   * Returning a Promise does not automatically end the refresh.
   * @Android
   * @iOS
   */
  onStartRefresh?: (event: { triggeredBy: 'startRefresh' | 'drag' }) => void;
  /**
   * Pull offset and measured header height in px. The height is zero until layout.
   * Progress is offset / headerSize when headerSize > 0, and may exceed 1.
   * @Android
   * @iOS
   */
  onRefreshOffsetChange?: (event: {
    offset: number;
    headerSize: number;
    isDragging: boolean;
  }) => void;
  /**
   * Native state: 0 idle, 1 released past the threshold, 2 refreshing.
   * Event order is platform-dependent. Use isDragging from the offset event for drag state.
   * @Android
   * @iOS
   */
  onRefreshStateChange?: (event: { state: number }) => void;
  /**
   * The native header was released. Reports the latest offset and measured height in px.
   * @Android
   * @iOS
   */
  onHeaderReleased?: (event: { offset: number; headerSize: number }) => void;
}

export interface ScrollCoordinatorOffset {
  /**
   * The absolute value of the header scroll offset, in px
   * @Android
   * @iOS
   * @Harmony
   * @PC
   * @Web
   */
  offset: number;
  /**
   * The absolute value of the scrollable distance (header height - toolbar height), in px
   * @Android
   * @iOS
   * @Harmony
   * @PC
   * @Web
   */
  height: number;
}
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

[ScrollCoordinator 组件源码](./sources/scroll-coordinator/ScrollCoordinator.tsx.txt) · [示例源码](./sources/scroll-coordinator/demo.tsx.txt) · [文档源码](./sources/scroll-coordinator/docs.md.txt)
