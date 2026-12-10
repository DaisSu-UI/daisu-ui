# Segmented 分段器

分段器用于展示多个选项并允许用户选择其中单个选项。适合在同一区域切换少量互斥选项及其关联内容。悬浮场景可用 `effect="glass"`，选中色保留 4px 容器内边距。按住选中项可水平拖拽，松手时选择允许操作的选项。

```tsx
import { Segmented } from '@daisu-ui/ui';
import { SegmentedRoot, SegmentedFrame, SegmentedTrack, SegmentedSlider, SegmentedItem, SegmentedLabel, SegmentedOutlineBorder } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 基础用法

通过 `options` 设置选项列表，通过 `value` 和 `onChange` 管理当前选中项。非受控使用时可通过 `defaultValue` 设置初始选中项。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | number>('点赞');

<Segmented
  options={['评论', '点赞', '贡献', '打赏']}
  value={value}
  onChange={(option) => {
    'background only';
    setValue(option.value);
  }}
/>
```

## 组件状态

### 禁用

设置 `disabled` 禁用整个分段器，也可以为 `options` 中的单个选项设置 `disabled`。

```tsx
<Segmented
  disabled
  defaultValue="点赞"
  options={['评论', '点赞', '贡献', '打赏']}
/>
<Segmented
  options={[
    { value: '评论' },
    { value: '点赞', disabled: true },
    { value: '贡献' },
  ]}
/>
```

## 组件变体

### 轮廓主题

通过 `theme="outline"` 切换为轮廓样式，默认使用 `card` 卡片主题。

```tsx
<Segmented
  theme="outline"
  defaultValue="点赞"
  options={['评论', '点赞', '贡献', '打赏']}
/>
```

## 组件样式

### 自定义渲染分段器标签

通过 `renderLabel` 自定义标签，回调提供 `option`、`active` 和 `disabled`。选项的额外数据可放入 `payload`。

```tsx
<Segmented
  options={[
    { value: '李雷', payload: { role: '设计师' } },
    { value: '韩梅梅', payload: { role: '开发者' } },
  ]}
  renderLabel={({ option, active }) => (
    <view>
      <text>
        {active ? '✓ ' : ''}
        {option.value}
      </text>
      <text>{option.payload?.role}</text>
    </view>
  )}
/>
```

## 特殊样式

### 在弹出框中使用

通过 `Popup` 的 `show` 控制弹出框，在其中放入分段器即可使用；选中项仍由 `value` 和 `onChange` 管理。

```tsx
import { Button, Popup } from '@daisu-ui/ui';

const [show, setShow] = useState(false);

const [value, setValue] = useState<string | number>('点赞');

<Button
  label="打开弹出框"
  onTap={() => {
    'background only';
    setShow(true);
  }}
/>
<Popup
  show={show}
  onChange={(next) => {
    'background only';
    setShow(next);
  }}
  position="bottom"
  closable
  round
  rootPortal
  style={{ padding: '24px', minHeight: '180px' }}
>
  <Segmented
    value={value}
    options={['评论', '点赞', '贡献', '打赏']}
    onChange={(option) => {
      'background only';
      setValue(option.value);
    }}
  />
</Popup>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户切换到另一项时反馈，初始化、回填、重复和禁用不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Segmented options={['选项A', '选项B']} enableHapticFeedback />
```

## Attributes 属性

### Segmented

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| options | 等宽选项；值须唯一，字符串与数值严格区分 | `readonly SegmentedInput<T>[]` | `[]` |
| value | 对应 v-model:value，受控值 | `SegmentedValue` | — |
| defaultValue | 非受控初始值 | `SegmentedValue` | — |
| disabled | 禁用全部选项，保留选中显示，不触发事件 | `boolean` | `false` |
| theme | 卡片滑块或轮廓分隔样式 | `'card' \| 'outline'` | `'card'` |
| className | 对应 custom-class | `string` | `''` |

泛型约束：`T = unknown`。

### SegmentedRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| options | 等宽选项；值须唯一，字符串与数值严格区分 | `readonly SegmentedInput<T>[]` | `[]` |
| value | 对应 v-model:value，受控值 | `SegmentedValue` | — |
| defaultValue | 非受控初始值 | `SegmentedValue` | — |
| disabled | 禁用全部选项，保留选中显示，不触发事件 | `boolean` | `false` |
| theme | 卡片滑块或轮廓分隔样式 | `'card' \| 'outline'` | `'card'` |
| className | 对应 custom-class | `string` | `''` |

泛型约束：`T = unknown`。

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SegmentedFrame | ViewPartProps |
| SegmentedTrack | ViewPartProps |
| SegmentedSlider | ViewPartProps |
| SegmentedItem | ViewPartProps |
| SegmentedLabel | TextPartProps |
| SegmentedOutlineBorder | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Segmented.onChange | 用户选择不同的可用项时触发；参数包含 value、disabled、payload | (option: SegmentedOption<T>) => void |
| Segmented.onClick | 每次点击可用项触发，包括重复点击当前项；先change后click | (option: SegmentedOption<T>) => void |
| SegmentedRoot.onChange | 用户选择不同的可用项时触发；参数包含 value、disabled、payload | (option: SegmentedOption<T>) => void |
| SegmentedRoot.onClick | 每次点击可用项触发，包括重复点击当前项；先change后click | (option: SegmentedOption<T>) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Segmented.renderLabel | 对应 label 插槽，可渲染头像等内容 | (state: { option: SegmentedOption<T>; active: boolean; disabled: boolean; }) => ReactNode |
| SegmentedRoot.renderLabel | 对应 label 插槽，可渲染头像等内容 | (state: { option: SegmentedOption<T>; active: boolean; disabled: boolean; }) => ReactNode |
| SegmentedRoot.render | 自定义区域内容 | (state: SegmentedRootState<T>) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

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

export type SegmentedInput<T = unknown> = SegmentedValue | SegmentedOption<T>;

export type SegmentedValue = string | number;

export type SegmentedOption<T = unknown> = {
  value: SegmentedValue;
  disabled?: boolean;
  payload?: T;
};

export type SegmentedRootState<T = unknown> = NonNullable<
  ReturnType<typeof useSegmentedController<T>>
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
| `--cso-ui-body-l-font-weight` | 共享主题 |
| `--cso-ui-comp-emphasize-tertiary` | 共享主题 |
| `--cso-ui-corner-radius-level10` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-font-secondary` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |

## 源代码

[Segmented 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedRoot 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedFrame 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedTrack 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedSlider 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedItem 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedLabel 组件源码](./sources/segmented/Segmented.tsx.txt) · [SegmentedOutlineBorder 组件源码](./sources/segmented/Segmented.tsx.txt) · [示例源码](./sources/segmented/demo.tsx.txt) · [文档源码](./sources/segmented/docs.md.txt)
