# Tab 标签页

标签页用于在同一页面内切换内容，支持滑动标签、下划线、内容切换和吸顶。

```tsx
import { Tabs } from '@daisu-ui/ui';
import { TabsRoot, TabsStandard, TabsStandardHeader, TabsNavScroll, TabsNavTrack, TabsNavItem, TabsNavLabel, TabsLine, TabsMapToggle, TabsMapTitle, TabsMapItems, TabsMapItem, TabsContent, TabsPanels, TabsPane, TabsMapMask } from '@daisu-ui/ui/primitives';
```

## 导航地图

### 展开全部标签

标签数量达到 `mapNum` 时可展开全部标签。标题默认使用当前语言的「全部」，可用 `mapTitle` 自定义。标题淡入淡出、箭头旋转和三列网格的展开收起使用同一 `duration`，默认 300 ms。

```tsx
<Tabs
  mapNum={10}
  mapTitle="全部"
  items={Array.from({ length: 12 }, (_, index) => ({
    name: index,
    title: `标签${index + 1}`,
  }))}
/>
```

## 组件类型

### 标准标签页

设置 `variant="standard"`，通过 `items` 的 `title`、`name` 和 `children` 配置标签与内容。

```tsx
<Tabs
  variant="standard"
  items={[
    { title: '标签一', name: 'one', children: <text>内容一</text> },
    { title: '标签二', name: 'two', children: <text>内容二</text> },
  ]}
/>
```

## 交互用法

### 受控切换

通过 `value` 和 `onChange` 管理当前标签，选项设置 `disabled` 后不可选择。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | number>('one');

<Tabs
  variant="standard"
  value={value}
  onChange={(next) => {
    'background only';
    setValue(next);
  }}
  items={[
    { title: '标签一', name: 'one' },
    { title: '标签二', name: 'two' },
    { title: '禁用', name: 'three', disabled: true },
  ]}
/>
```

## 组件样式

### 自定义颜色

通过 `color` 设置选中颜色，通过 `lineWidth` 设置指示线宽度。

```tsx
<Tabs
  variant="standard"
  color="#f86100"
  lineWidth={24}
  items={[{ title: '精选' }, { title: '推荐' }]}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户点击或滑动切换到不同页签时反馈；ref.setActive、回填和重复不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Tabs
  items={[
    { name: 'a', title: 'A' },
    { name: 'b', title: 'B' },
  ]}
  enableHapticFeedback
/>
```

## Attributes 属性

### Tabs

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| items | 数据项配置 | `readonly TabsItem[]` | 必填 |
| variant | 外观变体 | `'standard'` | — |
| value | 当前值；传入后由调用方更新 | `TabsValue` | — |
| defaultValue | 非受控模式的初始值 | `TabsValue` | `0` |
| slidable | 标签栏滑动策略 | `'auto' \| 'always'` | `'auto'` |
| slidableNum | 开启滑动布局的标签数量 | `number` | `6` |
| mapNum | 超过指定数量时展示标签导航 | `number` | `10` |
| mapTitle | 标签导航标题 | `string` | `''` |
| showScrollbar | 是否显示滚动条 | `boolean` | `false` |
| sticky | 是否吸顶 | `boolean` | `false` |
| offsetTop | 顶部偏移距离 | `number` | `0` |
| swipeable | 是否允许滑动切换内容 | `boolean` | `false` |
| animated | 是否启用切换动画 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| lineTheme | 标签指示线外观 | `TabsLineTheme` | `'normal'` |
| lineWidth | 指示线宽度 | `number \| string` | — |
| lineHeight | 行高或指示线高度 | `number \| string` | — |
| color | 内容颜色 | `string` | — |
| inactiveColor | 未选中状态颜色 | `string` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| ref | 组件实例引用 | `Ref<TabsRef>` | — |

### TabsRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| items | 数据项配置 | `readonly TabsItem[]` | 必填 |
| variant | 外观变体 | `'standard'` | — |
| value | 当前值；传入后由调用方更新 | `TabsValue` | — |
| defaultValue | 非受控模式的初始值 | `TabsValue` | `0` |
| slidable | 标签栏滑动策略 | `'auto' \| 'always'` | `'auto'` |
| slidableNum | 开启滑动布局的标签数量 | `number` | `6` |
| mapNum | 超过指定数量时展示标签导航 | `number` | `10` |
| mapTitle | 标签导航标题 | `string` | `''` |
| showScrollbar | 是否显示滚动条 | `boolean` | `false` |
| sticky | 是否吸顶 | `boolean` | `false` |
| offsetTop | 顶部偏移距离 | `number` | `0` |
| swipeable | 是否允许滑动切换内容 | `boolean` | `false` |
| animated | 是否启用切换动画 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| lineTheme | 标签指示线外观 | `TabsLineTheme` | `'normal'` |
| lineWidth | 指示线宽度 | `number \| string` | — |
| lineHeight | 行高或指示线高度 | `number \| string` | — |
| color | 内容颜色 | `string` | — |
| inactiveColor | 未选中状态颜色 | `string` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| ref | 组件实例引用 | `Ref<TabsRef>` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| TabsStandard | ViewPartProps |
| TabsStandardHeader | ViewPartProps |
| TabsNavScroll | ScrollPartProps |
| TabsNavTrack | ViewPartProps |
| TabsNavItem | ViewPartProps |
| TabsNavLabel | TextPartProps |
| TabsLine | ViewPartProps |
| TabsMapToggle | ViewPartProps |
| TabsMapTitle | TextPartProps |
| TabsMapItems | ViewPartProps |
| TabsMapItem | ViewPartProps |
| TabsContent | ViewPartProps |
| TabsPanels | ViewPartProps |
| TabsPane | ViewPartProps |
| TabsMapMask | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Tabs.onChange | 值发生变化时触发 | (value: TabsValue, event: TabsEvent) => void |
| Tabs.onClick | 点击时触发 | (event: TabsEvent) => void |
| Tabs.onDisabled | 对应操作发生时触发 | (event: TabsEvent) => void |
| TabsRoot.onChange | 值发生变化时触发 | (value: TabsValue, event: TabsEvent) => void |
| TabsRoot.onClick | 点击时触发 | (event: TabsEvent) => void |
| TabsRoot.onDisabled | 对应操作发生时触发 | (event: TabsEvent) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| TabsRoot.render | 自定义区域内容 | (state: TabsRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| setActive | 调用实例方法 | (value: TabsValue) => void |
| scrollIntoView | 调用实例方法 | () => void |
| updateLineStyle | 调用实例方法 | () => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type TabsItem = {
  name?: TabsValue;
  title: string;
  disabled?: boolean;
  lazy?: boolean;
  badgeProps?: Omit<BadgeProps, 'children'>;
  children?: ReactNode;
  className?: string;
};

export type TabsValue = string | number;

export type TabsEvent = { index: number; name: TabsValue };

export type TabsLineTheme = 'normal' | 'text' | 'underline' | 'dot';

export type TabsRootState = ReturnType<typeof useTabsController>;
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
| `--cso-ui-disabled-text` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-length-44` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Tabs 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsRoot 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsStandard 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsStandardHeader 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsNavScroll 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsNavTrack 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsNavItem 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsNavLabel 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsLine 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsMapToggle 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsMapTitle 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsMapItems 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsMapItem 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsContent 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsPanels 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsPane 组件源码](./sources/tabs/Tabs.tsx.txt) · [TabsMapMask 组件源码](./sources/tabs/Tabs.tsx.txt) · [示例源码](./sources/tabs/demo.tsx.txt) · [文档源码](./sources/tabs/docs.md.txt)
