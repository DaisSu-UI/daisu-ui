# Slider 滑块

滑块用于在一个数值范围内选择数值，支持区间值、步长、刻度和垂直布局。禁用时不声明原生滑动消费；启用时仅消费自身方向的手势。读屏可对每个手柄执行增加或减少，遵守步长、边界及双手柄顺序，并通过 onChange/onChangeEnd 返回结果。用 `effect="glass"` 启用手柄的玻璃态，拖动时手柄抬升，双手柄和垂直布局均可使用。

```tsx
import { Slider } from '@daisu-ui/ui';
import { SliderRoot, SliderFrame, SliderExtreme, SliderRail, SliderTrack, SliderFill, SliderMark, SliderMarkLabel, SliderThumb, SliderTooltip, SliderTooltipArrow, SliderHandle, SliderGrip } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 基础滑块

通过 `value` 和 `onChange` 管理滑块值，`min` 和 `max` 指定可选范围。

```tsx
import { useState } from '@lynx-js/react';

import type { SliderValue } from '@daisu-ui/ui';

const [value, setValue] = useState<SliderValue>(30);

<Slider value={value} onChange={setValue} min={0} max={100} />
```

## 组件样式

### 步长与刻度

通过 `step` 设置步长，`marks` 设置刻度，`showValue` 显示当前值。

```tsx
<Slider
  defaultValue={40}
  step={20}
  marks={[0, 20, 40, 60, 80, 100]}
  showValue
/>
```

## 组件状态

### 禁用

设置 `disabled` 禁止拖动滑块。

```tsx
<Slider value={50} disabled />
```

## Attributes 属性

### Slider

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | `'selection'` |
| value | number 或 readonly [number, number]，数组自动开启双向范围 | `SliderValue` | — |
| defaultValue | number 或 readonly [number, number]，数组自动开启双向范围 | `SliderValue` | `0` |
| min | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `0` |
| max | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `100` |
| step | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `1` |
| disabled | 默认 false | `boolean` | — |
| vertical | 默认 false | `boolean` | `false` |
| height | 纵向高度，默认 248px | `number` | `248` |
| theme | default / capsule | `'default' \| 'capsule'` | `'default'` |
| showExtremes | 默认 false | `boolean` | `false` |
| showValue | 拖动时显示值，默认 true | `boolean` | `true` |
| marks | 数字数组或数字到文字的映射 | `readonly number[] \| Readonly<Record<number, string>>` | — |
| className | 根节点样式类 / 无障碍名称 | `string` | `''` |
| accessibilityLabel | 根节点样式类 / 无障碍名称 | `string` | — |

### SliderRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | `'selection'` |
| value | number 或 readonly [number, number]，数组自动开启双向范围 | `SliderValue` | — |
| defaultValue | number 或 readonly [number, number]，数组自动开启双向范围 | `SliderValue` | `0` |
| min | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `0` |
| max | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `100` |
| step | 默认 0 / 100 / 1，步长以 min 为起点，范围手柄不交叉 | `number` | `1` |
| disabled | 默认 false | `boolean` | — |
| vertical | 默认 false | `boolean` | `false` |
| height | 纵向高度，默认 248px | `number` | `248` |
| theme | default / capsule | `'default' \| 'capsule'` | `'default'` |
| showExtremes | 默认 false | `boolean` | `false` |
| showValue | 拖动时显示值，默认 true | `boolean` | `true` |
| marks | 数字数组或数字到文字的映射 | `readonly number[] \| Readonly<Record<number, string>>` | — |
| className | 根节点样式类 / 无障碍名称 | `string` | `''` |
| accessibilityLabel | 根节点样式类 / 无障碍名称 | `string` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SliderFrame | ViewPartProps |
| SliderExtreme | TextPartProps |
| SliderRail | ViewPartProps |
| SliderTrack | ViewPartProps |
| SliderFill | ViewPartProps |
| SliderMark | ViewPartProps |
| SliderMarkLabel | TextPartProps |
| SliderThumb | ViewPartProps |
| SliderTooltip | ViewPartProps |
| SliderTooltipArrow | ViewPartProps |
| SliderHandle | ViewPartProps |
| SliderGrip | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Slider.onChange | 连续变化 / 拖动结束回调；参数为当前值 | (value: SliderValue) => void |
| Slider.onChangeEnd | 连续变化 / 拖动结束回调；参数为当前值 | (value: SliderValue) => void |
| SliderRoot.onChange | 连续变化 / 拖动结束回调；参数为当前值 | (value: SliderValue) => void |
| SliderRoot.onChangeEnd | 连续变化 / 拖动结束回调；参数为当前值 | (value: SliderValue) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| SliderRoot.render | 自定义区域内容 | (state: SliderRootState) => ReactNode |

## 数据类型

```tsx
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

export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type SliderValue = number | readonly [number, number];

export type SliderRootState = NonNullable<
  ReturnType<typeof useSliderController>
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
| `--cso-ui-control-surface` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-auxiliary` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Slider 组件源码](./sources/slider/Slider.tsx.txt) · [SliderRoot 组件源码](./sources/slider/Slider.tsx.txt) · [SliderFrame 组件源码](./sources/slider/Slider.tsx.txt) · [SliderExtreme 组件源码](./sources/slider/Slider.tsx.txt) · [SliderRail 组件源码](./sources/slider/Slider.tsx.txt) · [SliderTrack 组件源码](./sources/slider/Slider.tsx.txt) · [SliderFill 组件源码](./sources/slider/Slider.tsx.txt) · [SliderMark 组件源码](./sources/slider/Slider.tsx.txt) · [SliderMarkLabel 组件源码](./sources/slider/Slider.tsx.txt) · [SliderThumb 组件源码](./sources/slider/Slider.tsx.txt) · [SliderTooltip 组件源码](./sources/slider/Slider.tsx.txt) · [SliderTooltipArrow 组件源码](./sources/slider/Slider.tsx.txt) · [SliderHandle 组件源码](./sources/slider/Slider.tsx.txt) · [SliderGrip 组件源码](./sources/slider/Slider.tsx.txt) · [示例源码](./sources/slider/demo.tsx.txt) · [文档源码](./sources/slider/docs.md.txt)
