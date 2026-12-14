# InputNumber 计数器

计数器用于在指定范围内调整数值，支持精度、步长、空值和异步变更校验。键入时保留数字草稿，确认或失焦时按范围和精度格式化。默认开启的 `immediateChange` 会在可提交的输入变化时发出校验后的数值。默认外观与 outline-split 外观的加减按钮分隔线消费 `--cso-ui-comp-divider`；其他外观继续按自身规则显示或隐藏分隔线。

```tsx
import { InputNumber } from '@daisu-ui/ui';
import { InputNumberRoot, InputNumberAction, InputNumberHorizontal, InputNumberVertical, InputNumberDivider, InputNumberFrame, InputNumberInner } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 基础计数器

通过 `value` 和 `onChange` 管理数值，使用 `min` 和 `max` 限定范围。

```tsx
import { useState } from '@lynx-js/react';

import type { InputNumberValue } from '@daisu-ui/ui';

const [value, setValue] = useState<InputNumberValue>(1);

<InputNumber
  value={value}
  onChange={(event) => {
    'background only';
    setValue(event.value);
  }}
  min={1}
  max={10}
/>
```

## 组件样式

### 步长与精度

通过 `step` 设置每次增减的数值，通过 `precision` 设置小数位数。

```tsx
<InputNumber defaultValue={1.5} step={0.1} precision={1} min={0} />
```

## 组件状态

### 禁用与禁止输入

设置 `disabled` 禁用整个计数器，设置 `disableInput` 仅禁止手动输入。

```tsx
<InputNumber disabled />
<InputNumber disableInput defaultValue={3} />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。只在加减按钮或长按步进有效且beforeChange通过后反馈；键盘输入、初始化校正、边界和拒绝不反馈。长按受统一节流限制。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<InputNumber enableHapticFeedback hapticFeedbackType="selection" />
```

## Attributes 属性

### InputNumber

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| min | 最小值 | `number` | `1` |
| max | 最大值或数量上限 | `number` | — |
| step | 每次增加或减少的步长 | `number` | `1` |
| precision | 小数精度 | `number \| string` | `0` |
| stepStrictly | 是否严格按步长变化 | `boolean` | `false` |
| allowNull | 是否允许空值 | `boolean` | `false` |
| value | 当前值；传入后由调用方更新 | `InputNumberValue` | — |
| defaultValue | 非受控模式的初始值 | `InputNumberValue` | `1` |
| disabled | 是否禁用 | `boolean` | — |
| disableInput | 是否禁止手动输入 | `boolean` | `false` |
| disableMinus | 是否禁用减号 | `boolean` | `false` |
| disablePlus | 是否禁用加号 | `boolean` | `false` |
| withoutInput | 是否隐藏中间输入区域 | `boolean` | `false` |
| inputWidth | 输入区域宽度 | `number \| string` | `36` |
| placeholder | 占位内容或输入提示 | `string` | `''` |
| avoidKeyboard | 是否避让键盘 | `boolean` | `true` |
| beforeChange | 变化前校验；返回 false 或拒绝 Promise 可阻止变化 | `(value: InputNumberValue) => boolean \| Promise<boolean>` | — |
| longPress | 是否支持长按连续调整 | `boolean` | `false` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `true` |
| updateOnInit | 初始化时是否触发数值更新 | `boolean` | `true` |
| inputType | 原生输入类型 | `'number' \| 'digit'` | `'digit'` |
| theme | 外观主题 | `InputNumberTheme` | `'default'` |
| round | 圆角样式 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### InputNumberRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| min | 最小值 | `number` | `1` |
| max | 最大值或数量上限 | `number` | — |
| step | 每次增加或减少的步长 | `number` | `1` |
| precision | 小数精度 | `number \| string` | `0` |
| stepStrictly | 是否严格按步长变化 | `boolean` | `false` |
| allowNull | 是否允许空值 | `boolean` | `false` |
| value | 当前值；传入后由调用方更新 | `InputNumberValue` | — |
| defaultValue | 非受控模式的初始值 | `InputNumberValue` | `1` |
| disabled | 是否禁用 | `boolean` | — |
| disableInput | 是否禁止手动输入 | `boolean` | `false` |
| disableMinus | 是否禁用减号 | `boolean` | `false` |
| disablePlus | 是否禁用加号 | `boolean` | `false` |
| withoutInput | 是否隐藏中间输入区域 | `boolean` | `false` |
| inputWidth | 输入区域宽度 | `number \| string` | `36` |
| placeholder | 占位内容或输入提示 | `string` | `''` |
| avoidKeyboard | 是否避让键盘 | `boolean` | `true` |
| beforeChange | 变化前校验；返回 false 或拒绝 Promise 可阻止变化 | `(value: InputNumberValue) => boolean \| Promise<boolean>` | — |
| longPress | 是否支持长按连续调整 | `boolean` | `false` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `true` |
| updateOnInit | 初始化时是否触发数值更新 | `boolean` | `true` |
| inputType | 原生输入类型 | `'number' \| 'digit'` | `'digit'` |
| theme | 外观主题 | `InputNumberTheme` | `'default'` |
| round | 圆角样式 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| InputNumberAction | ViewPartProps |
| InputNumberHorizontal | ViewPartProps |
| InputNumberVertical | ViewPartProps |
| InputNumberDivider | ViewPartProps |
| InputNumberFrame | ViewPartProps |
| InputNumberInner | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| InputNumber.onChange | 值发生变化时触发 | (event: { value: InputNumberValue }) => void |
| InputNumber.onFocus | 获得焦点时触发 | (event: TextFieldEvent) => void |
| InputNumber.onBlur | 失去焦点时触发 | (event: TextFieldEvent) => void |
| InputNumberRoot.onChange | 值发生变化时触发 | (event: { value: InputNumberValue }) => void |
| InputNumberRoot.onFocus | 获得焦点时触发 | (event: TextFieldEvent) => void |
| InputNumberRoot.onBlur | 失去焦点时触发 | (event: TextFieldEvent) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| InputNumberRoot.render | 自定义区域内容 | (state: InputNumberRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type InputNumberValue = number | string;

export type InputNumberTheme =
  | 'default'
  | 'primary'
  | 'outline-split'
  | 'outline';

export type TextFieldEvent = {
  value: string;
  selectionStart?: number;
  selectionEnd?: number;
  isComposing?: boolean;
};

export type InputNumberRootState = NonNullable<
  ReturnType<typeof useInputNumberController>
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
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-comp-divider` | 共享主题 |
| `--cso-ui-length-28` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-line-strong` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[InputNumber 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberRoot 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberAction 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberHorizontal 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberVertical 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberDivider 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberFrame 组件源码](./sources/input-number/InputNumber.tsx.txt) · [InputNumberInner 组件源码](./sources/input-number/InputNumber.tsx.txt) · [示例源码](./sources/input-number/demo.tsx.txt) · [文档源码](./sources/input-number/docs.md.txt)
