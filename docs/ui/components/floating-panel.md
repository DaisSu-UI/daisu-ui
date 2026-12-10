# FloatingPanel 浮动面板

浮动面板在页面底部提供可拖动的内容区域，支持多档高度和内容拖拽。

```tsx
import { FloatingPanel } from '@daisu-ui/ui';
import { FloatingPanelRoot, FloatingPanelViewport, FloatingPanelFrame, FloatingPanelHeader, FloatingPanelBar, FloatingPanelScroll, FloatingPanelContent } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 多档高度

通过 `anchors` 设置可停留的高度，`defaultHeight` 指定初始高度。

```tsx
<FloatingPanel anchors={[100, 300, 500]} defaultHeight={100}>
  <text>向上拖动查看更多内容</text>
</FloatingPanel>
```

## 交互用法

### 监听高度变化

通过 `onHeightChange` 获取面板变化后的高度。

```tsx
<FloatingPanel
  anchors={[120, 360]}
  onHeightChange={(event) => {
    'background only';
    console.log(event.height);
  }}
>
  <text>面板内容</text>
</FloatingPanel>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户松手吸附至新档位时反馈；拖动中、取消、保持原档及程序高度更新不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<FloatingPanel anchors={[200, 500]} enableHapticFeedback>
  <text>拖动面板</text>
</FloatingPanel>
```

## Attributes 属性

### FloatingPanel

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| height | 高度 | `number` | — |
| defaultHeight | 面板初始高度 | `number` | `0` |
| anchors | 可停留的面板高度列表，单位 px | `readonly number[]` | — |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| contentDraggable | 是否允许拖动内容区域调整高度 | `boolean` | `true` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `false` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| showScrollbar | 是否显示滚动条 | `boolean` | `true` |
| zIndex | 浮层层级 | `number` | `10` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### FloatingPanelRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| height | 高度 | `number` | — |
| defaultHeight | 面板初始高度 | `number` | `0` |
| anchors | 可停留的面板高度列表，单位 px | `readonly number[]` | — |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| contentDraggable | 是否允许拖动内容区域调整高度 | `boolean` | `true` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `false` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| showScrollbar | 是否显示滚动条 | `boolean` | `true` |
| zIndex | 浮层层级 | `number` | `10` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| FloatingPanelViewport | ViewPartProps |
| FloatingPanelFrame | ViewPartProps |
| FloatingPanelHeader | ViewPartProps |
| FloatingPanelBar | ViewPartProps |
| FloatingPanelScroll | ScrollPartProps |
| FloatingPanelContent | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| FloatingPanel.onHeightChange | 对应操作发生时触发 | (event: { height: number }) => void |
| FloatingPanelRoot.onHeightChange | 对应操作发生时触发 | (event: { height: number }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| FloatingPanel.children | 自定义内容 | ReactNode |
| FloatingPanelRoot.children | 自定义内容 | ReactNode |
| FloatingPanelRoot.render | 自定义区域内容 | (state: FloatingPanelRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type FloatingPanelRootState = NonNullable<
  ReturnType<typeof useFloatingPanelController>
>;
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
| `--cso-ui-corner-radius-level16` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |

## 源代码

[FloatingPanel 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelRoot 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelViewport 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelFrame 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelHeader 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelBar 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelScroll 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [FloatingPanelContent 组件源码](./sources/floating-panel/FloatingPanel.tsx.txt) · [示例源码](./sources/floating-panel/demo.tsx.txt) · [文档源码](./sources/floating-panel/docs.md.txt)
