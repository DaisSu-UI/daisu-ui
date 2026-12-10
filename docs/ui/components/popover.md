# Popover 气泡

气泡用于在触发元素附近展示辅助内容或菜单，支持按钮锚定、边缘避让、方向、箭头和自定义内容；标准菜单项支持禁用与加载状态。标准菜单宽224px、圆角20px、正文16px，窄屏不超出左右各16px的边界，长文本换行。用 `effect="glass"` 设置气泡背板，并可用 `glass` 覆盖模糊和色调。

```tsx
import { Popover } from '@daisu-ui/ui';
import { PopoverRoot, PopoverMenu, PopoverMenuItemPart, PopoverMenuLine, PopoverMenuIcon, PopoverMenuText, PopoverText } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 文字气泡

通过 `content` 设置气泡文字，子节点作为触发元素。

```tsx
import { Button } from '@daisu-ui/ui';

<Popover content="这里是提示内容">
  <Button label="显示气泡" />
</Popover>
```

## 组件样式

### Liquid Glass

iOS 26 及更新版本在宿主支持时使用 Liquid Glass。Android 使用背景模糊，Web 使用半透明底。

```tsx
<Popover effect="glass" mode="menu" content={[{ content: '标记已读' }]}>
  <Button label="打开菜单" />
</Popover>
```

## 组件状态

### 菜单项禁用与加载

0.3.6 新增。`PopoverMenuItem.disabled` 与 `loading` 均为可选布尔值，默认 false。禁用项降低透明度；加载项用加载图标替换原图标并保留文案。两种状态均不触发 `onMenuClick`、不请求关闭菜单，也不锁住其他项；受控更新为 false 后可重新选择。正常选择仍按原始索引返回原始对象，先请求关闭再回调，并拦截重复点击。组件级 `Popover.disabled` 控制整个气泡；自定义 `contentNode` 的交互由使用方负责。

```tsx
import { useState } from '@lynx-js/react';

const [loading, setLoading] = useState(true);

<Popover
  mode="menu"
  content={[
    { content: '编辑', iconClass: 'edit' },
    { content: '删除', iconClass: 'delete', disabled: true },
    { content: '保存', iconClass: 'check', loading },
  ]}
  onMenuClick={({ item, index }) => {
    'background only';
    console.log(item, index);
  }}
>
  <Button label="状态菜单" />
</Popover>
<Button
  label="结束加载"
  onTap={() => {
    'background only';
    setLoading(false);
  }}
/>
```

## 组件样式

### 指定方向

通过 `placement` 设置气泡相对触发元素的位置。

```tsx
<Popover content="显示在上方" placement="top">
  <Button label="上方气泡" />
</Popover>
```

## 内容形态

### 自定义内容

通过 `contentNode` 传入自定义内容节点。

```tsx
<Popover contentNode={<text>自定义气泡内容</text>}>
  <Button label="查看内容" />
</Popover>
```

## 组合用法

### 嵌入输入组件

在 Search 等有层叠边界的组件插槽中使用时，开启 rootPortal 并配置 RootPortalHost，让菜单显示在后续输入框之上。

```tsx
import { RootPortalHost, Search } from '@daisu-ui/ui';

<RootPortalHost>
  <Search
    prefix={
      <Popover
        rootPortal
        mode="menu"
        content={[{ content: '全部' }, { content: '订单号' }]}
      >
        <text>类型</text>
      </Popover>
    }
  />
</RootPortalHost>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。仅mode="menu"选中可用菜单项时反馈一次；打开、关闭、重复点击、disabled和loading不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Popover mode="menu" content={[{ content: '操作' }]} enableHapticFeedback>
  <text>菜单</text>
</Popover>
```

## Attributes 属性

### Popover

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | — |
| disabled | 是否禁用 | `boolean` | — |
| zIndex | 浮层层级 | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | — |
| offset | 相对目标元素的偏移 | `BubbleOffset` | — |
| show | 是否显示 | `boolean` | — |
| defaultShow | 非受控模式的初始显示状态 | `boolean` | — |
| placement | 浮层相对触发元素的位置 | `BubblePlacement` | — |
| visibleArrow | 是否显示气泡箭头 | `boolean` | — |
| showClose | 是否显示关闭按钮 | `boolean` | — |
| duration | 动画或显示时长，单位 ms | `number` | — |
| arrowClassName | 气泡箭头类名 | `string` | — |
| popClassName | 气泡面板类名 | `string` | — |
| popStyle | 气泡面板样式 | `CSSProperties` | — |
| contentNode | contentNode 配置 | `ReactNode` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| content | 内容 | `string \| readonly PopoverMenuItem[]` | — |
| mode | 展示或格式化模式 | `'normal' \| 'menu'` | — |

### PopoverRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| children | 自定义内容 | `ReactNode` | — |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | — |
| disabled | 是否禁用 | `boolean` | — |
| zIndex | 浮层层级 | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | — |
| offset | 相对目标元素的偏移 | `BubbleOffset` | — |
| show | 是否显示 | `boolean` | — |
| defaultShow | 非受控模式的初始显示状态 | `boolean` | — |
| placement | 浮层相对触发元素的位置 | `BubblePlacement` | — |
| visibleArrow | 是否显示气泡箭头 | `boolean` | — |
| showClose | 是否显示关闭按钮 | `boolean` | — |
| duration | 动画或显示时长，单位 ms | `number` | — |
| arrowClassName | 气泡箭头类名 | `string` | — |
| popClassName | 气泡面板类名 | `string` | — |
| popStyle | 气泡面板样式 | `CSSProperties` | — |
| contentNode | contentNode 配置 | `ReactNode` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| content | 内容 | `string \| readonly PopoverMenuItem[]` | `''` |
| mode | 展示或格式化模式 | `'normal' \| 'menu'` | `'normal'` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| PopoverMenu | ViewPartProps |
| PopoverMenuItemPart | ViewPartProps |
| PopoverMenuLine | ViewPartProps |
| PopoverMenuIcon | ViewPartProps |
| PopoverMenuText | TextPartProps |
| PopoverText | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Popover.onChange | 值发生变化时触发 | (event: { show: boolean }) => void |
| Popover.onOpen | 打开时触发 | () => void |
| Popover.onClose | 关闭时触发 | () => void |
| Popover.onShowChange | 显示状态变化时触发 | (show: boolean) => void |
| Popover.onMenuClick | 对应操作发生时触发 | (event: { item: PopoverMenuItem; index: number }) => void |
| PopoverRoot.onChange | 值发生变化时触发 | (event: { show: boolean }) => void |
| PopoverRoot.onOpen | 打开时触发 | () => void |
| PopoverRoot.onClose | 关闭时触发 | () => void |
| PopoverRoot.onShowChange | 显示状态变化时触发 | (show: boolean) => void |
| PopoverRoot.onMenuClick | 对应操作发生时触发 | (event: { item: PopoverMenuItem; index: number }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Popover.children | 自定义内容 | ReactNode |
| Popover.contentNode | 自定义区域内容 | ReactNode |
| PopoverRoot.children | 自定义内容 | ReactNode |
| PopoverRoot.contentNode | 自定义区域内容 | ReactNode |
| PopoverRoot.render | 自定义区域内容 | (state: PopoverRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | () => void |
| close | 关闭面板 | () => void |
| updatePosition | 重新计算位置 | () => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type BubbleOffset =
  | number
  | readonly number[]
  | { x: number; y: number };

export type BubblePlacement =
  | 'top'
  | 'top-start'
  | 'top-end'
  | 'bottom'
  | 'bottom-start'
  | 'bottom-end'
  | 'left'
  | 'left-start'
  | 'left-end'
  | 'right'
  | 'right-start'
  | 'right-end';

export type ButtonEffect = 'default' | 'glass';

export type ButtonGlassOptions = {
  /** Blur strength in CSS px; defaults to 16. */
  blurRadius?: number;
  /** Native glass material, when available. Defaults to regular. */
  style?: 'regular' | 'clear';
  /** Native glass touch highlighting. Off by default; does not disable control taps. */
  interactive?: boolean;
  /** Android backdrop capture. Keep true for moving backgrounds; false stops automatic sampling. */
  autoUpdate?: boolean;
  /** Omitted colors follow the current theme. */
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
};

export type PopoverMenuItem = {
  content: string;
  iconClass?: string;
  /** 禁用当前菜单项；点击不关闭菜单，也不触发 onMenuClick。默认 false。 */
  disabled?: boolean;
  /** 显示加载图标并保留文案；加载期间不可选择。默认 false。 */
  loading?: boolean;
  [key: string]: unknown;
};

export type PopoverRootState = ReturnType<typeof useBubbleController> & {
  mode: 'normal' | 'menu';
  items: readonly PopoverMenuItem[];
  content: PopoverProps['content'];
  choose: (item: PopoverMenuItem, index: number) => void;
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
| `--cso-ui-body-l-font-size` | 共享主题 |
| `--cso-ui-corner-radius-level10` | 共享主题 |
| `--cso-ui-length-22` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-popover-font-size` | 当前组件 |
| `--cso-ui-popover-line-height` | 当前组件 |
| `--cso-ui-popover-radius` | 当前组件 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-veil` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Popover 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverRoot 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverMenu 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverMenuItemPart 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverMenuLine 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverMenuIcon 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverMenuText 组件源码](./sources/popover/Popover.tsx.txt) · [PopoverText 组件源码](./sources/popover/Popover.tsx.txt) · [示例源码](./sources/popover/demo.tsx.txt) · [文档源码](./sources/popover/docs.md.txt)
