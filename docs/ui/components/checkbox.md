# Checkbox 复选框

复选框用于选择一个或多个选项，支持分组、禁用、只读和按钮外观。默认选中色跟随 ConfigProvider 的主题 primary，可通过 checkedColor 覆盖。

```tsx
import { Checkbox, CheckboxGroup } from '@daisu-ui/ui';
import { CheckboxRoot, CheckboxGroupRoot, CheckboxGroupFrame } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 独立复选框

通过 `value` 表示选中状态，`onChange` 返回变化后的值，子节点用于显示选项文案。

```tsx
import { useState } from '@lynx-js/react';

const [checked, setChecked] = useState(false);

<Checkbox
  value={checked}
  onChange={(event) => {
    'background only';
    setChecked(Boolean(event.value));
  }}
>
  我已阅读并同意协议
</Checkbox>
```

## 组合用法

### 复选框组

在 `CheckboxGroup` 中组合多个选项，`defaultValue` 设置默认选中的值列表。

```tsx
<CheckboxGroup defaultValue={['apple']}>
  <Checkbox value="apple">苹果</Checkbox>
  <Checkbox value="orange">橙子</Checkbox>
</CheckboxGroup>
```

## 组件状态

### 禁用与按钮样式

设置 `disabled` 禁用选项，设置分组的 `type="button"` 使用按钮外观。

```tsx
<Checkbox disabled>禁用选项</Checkbox>
<CheckboxGroup type="button">
  <Checkbox value="one">选项一</Checkbox>
  <Checkbox value="two">选项二</Checkbox>
</CheckboxGroup>
```

## 主题定制

### 跟随主题色

0.3.6 起，选中和半选状态默认使用 `--cso-ui-primary`，响应浅深主题和 `themeVars.primary` 的变化；显式 `checkedColor` 优先，`renderIcon` 自定义图标仍由使用方设置颜色。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider themeVars={{ primary: '#7c35b8' }}>
  <Checkbox value>主题多选</Checkbox>
  <Checkbox indeterminate>主题半选</Checkbox>
  <Checkbox value checkedColor="#267c43">
    单项覆盖颜色
  </Checkbox>
</ConfigProvider>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户有效勾选或取消时反馈；组min/max、readonly、disabled拦截时不反馈。组可统一禁用，子项不能绕过；ref.toggle/toggleAll为程序调用，不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Checkbox name="option" enableHapticFeedback hapticFeedbackType="selection">
  选择项
</Checkbox>
```

## Attributes 属性

### Checkbox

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
| name | 名称或标识 | `ChoiceValue` | — |
| value | 当前值；传入后由调用方更新 | `ChoiceValue` | — |
| defaultValue | 非受控模式的初始值 | `ChoiceValue` | — |
| trueValue | 选中状态对应的值 | `ChoiceValue` | — |
| falseValue | 未选中状态对应的值 | `ChoiceValue` | — |
| indeterminate | 是否显示半选状态 | `boolean` | — |

### CheckboxGroup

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
| value | 当前值；传入后由调用方更新 | `readonly ChoiceValue[]` | — |
| defaultValue | 非受控模式的初始值 | `readonly ChoiceValue[]` | — |
| min | 最小值 | `number` | — |
| max | 最大值或数量上限 | `number` | — |

### CheckboxRoot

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
| name | 名称或标识 | `ChoiceValue` | — |
| value | 当前值；传入后由调用方更新 | `ChoiceValue` | — |
| defaultValue | 非受控模式的初始值 | `ChoiceValue` | — |
| trueValue | 选中状态对应的值 | `ChoiceValue` | — |
| falseValue | 未选中状态对应的值 | `ChoiceValue` | — |
| indeterminate | 是否显示半选状态 | `boolean` | — |

### CheckboxGroupRoot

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
| value | 当前值；传入后由调用方更新 | `readonly ChoiceValue[]` | — |
| defaultValue | 非受控模式的初始值 | `readonly ChoiceValue[]` | — |
| min | 最小值 | `number` | — |
| max | 最大值或数量上限 | `number` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CheckboxGroupFrame | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Checkbox.onChange | 值发生变化时触发 | (event: { value: ChoiceValue }) => void |
| CheckboxGroup.onChange | 值发生变化时触发 | (event: { value: ChoiceValue[] }) => void |
| CheckboxRoot.onChange | 值发生变化时触发 | (event: { value: ChoiceValue }) => void |
| CheckboxGroupRoot.onChange | 值发生变化时触发 | (event: { value: ChoiceValue[] }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Checkbox.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| Checkbox.children | 自定义内容 | ReactNode |
| CheckboxGroup.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| CheckboxGroup.children | 自定义内容 | ReactNode |
| CheckboxRoot.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| CheckboxRoot.children | 自定义内容 | ReactNode |
| CheckboxRoot.render | 自定义区域内容 | (state: CheckboxRootState) => ReactNode |
| CheckboxGroupRoot.renderIcon | 自定义图标 | (state: { isChecked: boolean }) => ReactNode |
| CheckboxGroupRoot.children | 自定义内容 | ReactNode |
| CheckboxGroupRoot.render | 自定义区域内容 | (state: CheckboxGroupRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| toggle | 调用实例方法 | () => void |
| toggleAll | 调用实例方法 | (options?: boolean \| { checked?: boolean; skipDisabled?: boolean }) => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type ChoiceType = 'circle' | 'square' | 'dot' | 'button';

export type ChoiceValue = string | number | boolean;

export type CheckboxRootState = NonNullable<
  ReturnType<typeof useCheckboxController>
>;

export type CheckboxGroupRootState = NonNullable<
  ReturnType<typeof useCheckboxGroupController>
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

[Checkbox 组件源码](./sources/checkbox/Checkbox.tsx.txt) · [CheckboxGroup 组件源码](./sources/checkbox/Checkbox.tsx.txt) · [CheckboxRoot 组件源码](./sources/checkbox/Checkbox.tsx.txt) · [CheckboxGroupRoot 组件源码](./sources/checkbox/Checkbox.tsx.txt) · [CheckboxGroupFrame 组件源码](./sources/checkbox/Checkbox.tsx.txt) · [示例源码](./sources/checkbox/demo.tsx.txt) · [文档源码](./sources/checkbox/docs.md.txt)
