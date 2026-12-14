# PickerView 选择器视图

选择器视图将滚轮面板直接嵌入页面，适合自定义弹层或固定区域选择。

```tsx
import { PickerView } from '@daisu-ui/ui';
import { PickerViewRoot, PickerColumn, PickerOptionPart, PickerViewFrame, PickerIndicator, PickerColumnsPart, PickerFade, PickerViewLoading } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 单列选择

通过 `columns` 配置选项，通过 `onChange` 获取滚轮选择结果。

```tsx
<PickerView
  columns={[
    { value: 'sh', label: '上海' },
    { value: 'bj', label: '北京' },
  ]}
  onChange={(event) => {
    'background only';
    console.log(event.value);
  }}
/>
```

## 组件样式

### 滚轮高度

通过 `visibleItemCount` 设置可见选项的行数。

```tsx
<PickerView
  visibleItemCount={5}
  columns={[
    { value: 1, label: '选项一' },
    { value: 2, label: '选项二' },
  ]}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户拖动及惯性滚动跨入新的有效格时轻触感，格内移动和停稳吸附不重复反馈；程序回填、联动重建列、禁用和加载静默。选中值仍按原停稳时机回填，快速滚动受全局minInterval限频，不排队补震。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<PickerView
  columns={['选项A', '选项B', '选项C']}
  enableHapticFeedback
  hapticFeedbackType="selection"
/>
```

## Attributes 属性

### PickerView

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| valueKey | 选项值字段名 | `string` | — |
| labelKey | 显示文案字段名 | `string` | — |
| childrenKey | 子节点字段名 | `string` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `readonly PickerValue[]` | — |
| columns | 列或选项配置 | `PickerColumns` | 必填 |
| cascade | 是否联动后续选项列 | `boolean` | `false` |
| itemHeight | 数据项高度 | `number` | `44` |
| visibleItemCount | 滚轮可见行数 | `number` | `6` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### PickerViewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| valueKey | 选项值字段名 | `string` | — |
| labelKey | 显示文案字段名 | `string` | — |
| childrenKey | 子节点字段名 | `string` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `readonly PickerValue[]` | — |
| columns | 列或选项配置 | `PickerColumns` | 必填 |
| cascade | 是否联动后续选项列 | `boolean` | `false` |
| itemHeight | 数据项高度 | `number` | `44` |
| visibleItemCount | 滚轮可见行数 | `number` | `6` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| PickerColumn | ScrollPartProps |
| PickerOptionPart | ViewPartProps |
| PickerViewFrame | ViewPartProps |
| PickerIndicator | ViewPartProps |
| PickerColumnsPart | ViewPartProps |
| PickerFade | ViewPartProps |
| PickerViewLoading | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| PickerView.onChange | 值发生变化时触发 | (event: PickerChange) => void |
| PickerView.onPickStart | 对应操作发生时触发 | () => void |
| PickerView.onPickEnd | 对应操作发生时触发 | () => void |
| PickerViewRoot.onChange | 值发生变化时触发 | (event: PickerChange) => void |
| PickerViewRoot.onPickStart | 对应操作发生时触发 | () => void |
| PickerViewRoot.onPickEnd | 对应操作发生时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| PickerViewRoot.render | 自定义区域内容 | (state: PickerViewRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| getSelected | 调用实例方法 | () => PickerChange |
| getSelectedOptions | 调用实例方法 | () => PickerOption[] |
| getSelectedValues | 调用实例方法 | () => PickerValue[] |
| getSelectedLabels | 调用实例方法 | () => string[] |
| getSelectedIndex | 调用实例方法 | () => number[] |
| getColumnsData | 调用实例方法 | () => readonly (readonly PickerOption[])[] |
| getColumnData | 调用实例方法 | (index: number) => readonly PickerOption[] |
| getColumnIndex | 调用实例方法 | (index: number) => number |
| resetColumns | 调用实例方法 | (columns: PickerColumns) => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type PickerValue = string | number;

export type PickerColumns =
  | readonly PickerColumnItem[]
  | readonly (readonly PickerColumnItem[])[];

export type PickerChange = {
  value: PickerValue[];
  selectedItems: PickerOption[];
  selectedValues: PickerValue[];
  selectedOptions: PickerOption[];
  selectedLabels: string[];
  selectedIndexes: number[];
  columnIndex: number;
};

export type PickerViewRootState = NonNullable<
  ReturnType<typeof usePickerViewController>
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

[PickerView 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerViewRoot 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerColumn 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerOptionPart 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerViewFrame 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerIndicator 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerColumnsPart 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerFade 组件源码](./sources/picker-view/PickerView.tsx.txt) · [PickerViewLoading 组件源码](./sources/picker-view/PickerView.tsx.txt) · [示例源码](./sources/picker-view/demo.tsx.txt) · [文档源码](./sources/picker-view/docs.md.txt)
