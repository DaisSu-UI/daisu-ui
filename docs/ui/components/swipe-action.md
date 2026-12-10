# SwipeAction 滑动操作

滑动操作通过左右滑动展示快捷操作，适合列表中的删除、收藏等操作入口。

```tsx
import { SwipeAction } from '@daisu-ui/ui';
import { SwipeActionRoot, SwipeActionFrame, SwipeTrack, SwipeSide, SwipeBody } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 右侧操作

通过 `right` 设置向左滑动后展示的操作区，子节点作为列表内容。

```tsx
import { Button, Cell } from '@daisu-ui/ui';

<SwipeAction right={<Button label="删除" tone="danger" />}>
  <Cell title="向左滑动" value="展示操作" />
</SwipeAction>
```

## 组件状态

### 禁用滑动

设置 `disabled` 禁止展开滑动操作区。

```tsx
<SwipeAction disabled right={<Button label="删除" />}>
  <Cell title="禁用滑动" />
</SwipeAction>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户滑动至展开档位时反馈；关闭、取消、ref调用及value回填不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<SwipeAction right={<text>操作</text>} enableHapticFeedback>
  <text>左滑操作</text>
</SwipeAction>
```

## Attributes 属性

### SwipeAction

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `SwipeActionStatus` | — |
| defaultValue | 非受控模式的初始值 | `SwipeActionStatus` | `'close'` |
| disabled | 是否禁用 | `boolean` | `false` |
| beforeClose | 关闭前校验 | `SwipeActionBeforeClose` | — |
| left | 左侧内容 | `ReactNode` | — |
| right | 右侧内容 | `ReactNode` | — |
| children | 自定义内容 | `ReactNode` | — |
| duration | 动画或显示时长，单位 ms | `number` | `600` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### SwipeActionRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `SwipeActionStatus` | — |
| defaultValue | 非受控模式的初始值 | `SwipeActionStatus` | `'close'` |
| disabled | 是否禁用 | `boolean` | `false` |
| beforeClose | 关闭前校验 | `SwipeActionBeforeClose` | — |
| left | 左侧内容 | `ReactNode` | — |
| right | 右侧内容 | `ReactNode` | — |
| children | 自定义内容 | `ReactNode` | — |
| duration | 动画或显示时长，单位 ms | `number` | `600` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SwipeActionFrame | ViewPartProps |
| SwipeTrack | ViewPartProps |
| SwipeSide | ViewPartProps |
| SwipeBody | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| SwipeAction.onChange | 值发生变化时触发 | (value: SwipeActionStatus) => void |
| SwipeAction.onClick | 点击时触发 | (event: SwipeActionClickEvent) => void |
| SwipeActionRoot.onChange | 值发生变化时触发 | (value: SwipeActionStatus) => void |
| SwipeActionRoot.onClick | 点击时触发 | (event: SwipeActionClickEvent) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| SwipeAction.left | 左侧内容 | ReactNode |
| SwipeAction.right | 右侧内容 | ReactNode |
| SwipeAction.children | 自定义内容 | ReactNode |
| SwipeActionRoot.left | 左侧内容 | ReactNode |
| SwipeActionRoot.right | 右侧内容 | ReactNode |
| SwipeActionRoot.children | 自定义内容 | ReactNode |
| SwipeActionRoot.render | 自定义区域内容 | (state: SwipeActionRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| close | 关闭面板 | (reason?: SwipeActionReason, position?: SwipeActionPosition) => Promise<boolean> |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type SwipeActionStatus = 'left' | 'close' | 'right';

export type SwipeActionBeforeClose = (
  reason: SwipeActionReason,
  position: SwipeActionPosition,
) => boolean | Promise<boolean>;

export type SwipeActionClickEvent = { value: SwipeActionPosition };

export type SwipeActionRootState = NonNullable<
  ReturnType<typeof useSwipeActionController>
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

## 源代码

[SwipeAction 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [SwipeActionRoot 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [SwipeActionFrame 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [SwipeTrack 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [SwipeSide 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [SwipeBody 组件源码](./sources/swipe-action/SwipeAction.tsx.txt) · [示例源码](./sources/swipe-action/demo.tsx.txt) · [文档源码](./sources/swipe-action/docs.md.txt)
