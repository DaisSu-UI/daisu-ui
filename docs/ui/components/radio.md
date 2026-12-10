# Radio 单选

单选框用于从互斥选项中选择一项，通过 RadioGroup 管理选中值和公共属性。默认选中色跟随 ConfigProvider 的主题 primary，可通过 checkedColor 覆盖。

```tsx
import { Radio, RadioGroup } from '@daisu-ui/ui';
import { RadioRoot, RadioGroupRoot, RadioGroupFrame } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 单选框组

通过 `RadioGroup.value` 与 `onChange` 管理当前选项，每个 `Radio.value` 指定选项值。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | null>('one');

<RadioGroup value={value} onChange={setValue}>
  <Radio value="one">选项一</Radio>
  <Radio value="two">选项二</Radio>
</RadioGroup>
```

## 组件状态

### 禁用选项

在选项上设置 `disabled`，该选项不能被选中。

```tsx
<RadioGroup defaultValue="one">
  <Radio value="one">可用选项</Radio>
  <Radio value="two" disabled>
    禁用选项
  </Radio>
</RadioGroup>
```

## 组件变体

### 按钮单选框

设置 `RadioGroup.type="button"` 使用按钮外观。

```tsx
<RadioGroup type="button" defaultValue="one">
  <Radio value="one">选项一</Radio>
  <Radio value="two">选项二</Radio>
</RadioGroup>
```

## 主题定制

### 跟随主题色

0.3.6 起，默认选中态读取 `--cso-ui-primary`，响应浅深主题和 `themeVars.primary` 的变化；`checkedColor` 可在组或单项上覆盖，单项优先。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider themeVars={{ primary: '#7c35b8' }}>
  <RadioGroup defaultValue="one">
    <Radio value="one">主题单选</Radio>
    <Radio value="two" checkedColor="#267c43">
      单项覆盖颜色
    </Radio>
  </RadioGroup>
</ConfigProvider>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户改变有效选中项或允许取消时反馈；组统一控制，重复选择和readonly/disabled不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<RadioGroup enableHapticFeedback hapticFeedbackType="selection">
  <Radio value="a">A</Radio>
  <Radio value="b">B</Radio>
</RadioGroup>
```

## Attributes 属性

### Radio

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `ChoiceType` | — |
| checkedColor | 选中颜色 | `string` | — |
| uncheckedColor | 未选中颜色 | `string` | — |
| disabled | 是否禁用 | `boolean \| null` | — |
| readonly | 是否只读 | `boolean \| null` | — |
| placement | 浮层相对触发元素的位置 | `'left' \| 'right'` | — |
| direction | 布局或展开方向 | `'horizontal' \| 'vertical'` | — |
| size | 尺寸 | `'large'` | — |
| maxWidth | 最大宽度 | `string` | — |
| labelClassName | 选项文字类名 | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `ChoiceValue` | 必填 |

### RadioGroup

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `ChoiceType` | — |
| checkedColor | 选中颜色 | `string` | — |
| uncheckedColor | 未选中颜色 | `string` | — |
| disabled | 是否禁用 | `boolean \| null` | — |
| readonly | 是否只读 | `boolean \| null` | — |
| placement | 浮层相对触发元素的位置 | `'left' \| 'right'` | — |
| direction | 布局或展开方向 | `'horizontal' \| 'vertical'` | — |
| size | 尺寸 | `'large'` | — |
| maxWidth | 最大宽度 | `string` | — |
| labelClassName | 选项文字类名 | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `T \| null` | — |
| defaultValue | 非受控模式的初始值 | `T \| null` | — |
| allowUncheck | 是否允许取消当前选项 | `boolean` | — |

泛型约束：`T extends ChoiceValue = ChoiceValue`。

### RadioRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `ChoiceType` | — |
| checkedColor | 选中颜色 | `string` | — |
| uncheckedColor | 未选中颜色 | `string` | — |
| disabled | 是否禁用 | `boolean \| null` | — |
| readonly | 是否只读 | `boolean \| null` | — |
| placement | 浮层相对触发元素的位置 | `'left' \| 'right'` | — |
| direction | 布局或展开方向 | `'horizontal' \| 'vertical'` | — |
| size | 尺寸 | `'large'` | — |
| maxWidth | 最大宽度 | `string` | — |
| labelClassName | 选项文字类名 | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `ChoiceValue` | 必填 |

### RadioGroupRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `ChoiceType` | — |
| checkedColor | 选中颜色 | `string` | — |
| uncheckedColor | 未选中颜色 | `string` | — |
| disabled | 是否禁用 | `boolean \| null` | — |
| readonly | 是否只读 | `boolean \| null` | — |
| placement | 浮层相对触发元素的位置 | `'left' \| 'right'` | — |
| direction | 布局或展开方向 | `'horizontal' \| 'vertical'` | — |
| size | 尺寸 | `'large'` | — |
| maxWidth | 最大宽度 | `string` | — |
| labelClassName | 选项文字类名 | `string` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |
| value | 当前值；传入后由调用方更新 | `T \| null` | — |
| defaultValue | 非受控模式的初始值 | `T \| null` | — |
| allowUncheck | 是否允许取消当前选项 | `boolean` | — |

泛型约束：`T extends ChoiceValue = ChoiceValue`。

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| RadioGroupFrame | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| RadioGroup.onChange | 值发生变化时触发 | (value: T \| null) => void |
| RadioGroupRoot.onChange | 值发生变化时触发 | (value: T \| null) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Radio.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| Radio.children | 自定义内容 | ReactNode |
| RadioGroup.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| RadioGroup.children | 自定义内容 | ReactNode |
| RadioRoot.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| RadioRoot.children | 自定义内容 | ReactNode |
| RadioRoot.render | 自定义区域内容 | (state: RadioRootState) => ReactNode |
| RadioGroupRoot.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| RadioGroupRoot.children | 自定义内容 | ReactNode |
| RadioGroupRoot.render | 自定义区域内容 | (state: RadioGroupRootState<T>) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type ChoiceType = 'circle' | 'square' | 'dot' | 'button';

export type ChoiceValue = string | number | boolean;

export type RadioRootState = NonNullable<ReturnType<typeof useRadioController>>;

export type RadioGroupRootState<T extends ChoiceValue = ChoiceValue> =
  ReturnType<typeof useRadioGroupController<T>>;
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

[Radio 组件源码](./sources/radio/Radio.tsx.txt) · [RadioGroup 组件源码](./sources/radio/Radio.tsx.txt) · [RadioRoot 组件源码](./sources/radio/Radio.tsx.txt) · [RadioGroupRoot 组件源码](./sources/radio/Radio.tsx.txt) · [RadioGroupFrame 组件源码](./sources/radio/Radio.tsx.txt) · [示例源码](./sources/radio/demo.tsx.txt) · [文档源码](./sources/radio/docs.md.txt)
