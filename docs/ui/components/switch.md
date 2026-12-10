# Switch 开关

开关用于切换两个互斥状态，支持加载、禁用、自定义值和切换前校验。用 `effect="glass"` 启用手柄的玻璃态，可点击或拖动手柄切换，修改前校验仍由 `beforeChange` 控制。

```tsx
import { Switch } from '@daisu-ui/ui';
```

## 触感反馈

### 组件独立开关与类型

需在ConfigProvider注入hapticAdapter。enableHapticFeedback默认true，hapticFeedbackType默认selection，可选light/medium/heavy。仅在beforeChange校验通过、发出切换事件时反馈；初始化、程序回填、disabled/loading、校验拒绝和异步校验失效不触发。遵守UI全局和宿主震动开关。这是Daisu交互适配，不将其宣称为已核对的华为Toggle同名API。测试入口见ConfigProvider触感适配器Demo。

```tsx
<Switch enableHapticFeedback hapticFeedbackType="selection" />
<Switch enableHapticFeedback={false} />
```

## 组件类型

### 受控开关

通过 `value` 和 `onChange` 控制开关，事件中的 `value` 为切换后的值。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState(true);

<Switch
  value={value}
  onChange={(event) => {
    'background only';
    setValue(Boolean(event.value));
  }}
/>
```

## 组件状态

### 加载与禁用

设置 `loading` 展示加载状态，设置 `disabled` 禁止切换。

```tsx
<Switch loading />
<Switch value disabled />
```

## 交互用法

### 异步校验

通过 `beforeChange` 在切换前执行异步校验，返回 `true` 后才更新状态。

```tsx
<Switch
  beforeChange={async (value) => {
    'background only';
    console.log(value);
    return true;
  }}
/>
```

## Attributes 属性

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | `'selection'` |
| style | 根节点样式 | `PartStyle` | — |
| disabled | 是否禁用 | `boolean` | — |
| value | 当前值；传入后由调用方更新 | `SwitchValue` | — |
| defaultValue | 非受控模式的初始值 | `SwitchValue` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | — |
| activeValue | 开启状态对应的值 | `SwitchValue` | — |
| inactiveValue | 关闭状态对应的值 | `SwitchValue` | — |
| beforeChange | 变化前校验；返回 false 或拒绝 Promise 可阻止变化 | `(value: SwitchValue) => boolean \| Promise<boolean>` | — |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |
| activeColor | 选中状态颜色 | `string` | — |
| inactiveColor | 未选中状态颜色 | `string` | — |
| size | 尺寸 | `number \| string` | `26` |
| shape | 形状 | `'round' \| 'square'` | `'round'` |
| loadingProps | 加载指示器属性 | `Partial<LoadingProps>` | — |
| activeText | 开启状态文字 | `string` | — |
| inactiveText | 关闭状态文案 | `string` | — |
| activeIcon | 激活状态图标 | `string \| ReactNode` | — |
| inactiveIcon | 未激活状态图标 | `string \| ReactNode` | — |
| activeActionIcon | activeActionIcon 配置 | `string \| ReactNode` | — |
| inactiveActionIcon | inactiveActionIcon 配置 | `string \| ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| onChange | 值发生变化时触发 | (event: { value: SwitchValue }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| activeIcon | 激活状态图标 | string \| ReactNode |
| inactiveIcon | 未激活状态图标 | string \| ReactNode |
| activeActionIcon | 自定义区域内容 | string \| ReactNode |
| inactiveActionIcon | 自定义区域内容 | string \| ReactNode |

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

export type PartStyle = CSSProperties & {
  [key: `--${string}`]: string | number | undefined;
};

export type SwitchValue = boolean | string | number;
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
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-line-strong` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |

## 源代码

[Switch 组件源码](./sources/switch/Switch.tsx.txt) · [示例源码](./sources/switch/demo.tsx.txt) · [文档源码](./sources/switch/docs.md.txt)
