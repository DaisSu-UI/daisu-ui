# Calendar 日历选择器

日历选择器通过弹层提供单日、日期范围和多种日期选择模式，适合预约与筛选。确认操作区上方的分隔线默认消费 `--cso-ui-comp-divider`，跟随当前主题。

```tsx
import { Calendar } from '@daisu-ui/ui';
import { CalendarRoot, CalendarShortcuts, CalendarRange, CalendarRangeItem, CalendarRangeEllipsis, CalendarRangeLine, CalendarRangeSeparator, CalendarConfirm, CalendarConfirmLine, CalendarConfirmButton } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 弹层日历

通过 `visible` 控制日历弹层，`type="date"` 使用单日模式，`onConfirm` 返回选择的日期。自定义“选择今天”按钮可调用 `CalendarRef.setValue(value)` 更新草稿并定位，点击确定后再提交。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [visible, setVisible] = useState(false);

<Button
  label="选择日期"
  onTap={() => {
    'background only';
    setVisible(true);
  }}
/>
<Calendar
  visible={visible}
  onVisibleChange={setVisible}
  type="date"
  onConfirm={(event) => {
    'background only';
    console.log(event.value);
  }}
/>
```

## 组件变体

### 日期范围

设置 `type="daterange"` 选择日期范围，通过 `title` 设置面板标题。

```tsx
<Calendar visible={false} type="daterange" title="选择入住日期" />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户有效选择日期或时间时反馈；内嵌时间滚轮不重复反馈。初始化、回填、重复和禁用不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Calendar enableHapticFeedback hapticFeedbackType="selection" />
```

## Attributes 属性

### Calendar

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | `''` |
| type | 类型 | `CalendarType` | `'date'` |
| disabled | 是否禁用 | `boolean` | — |
| value | 当前值；传入后由调用方更新 | `CalendarValue` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| immediateChange | 输入时是否立即触发变化 | `boolean` | — |
| minDate | 最小可选择日期 | `number` | — |
| maxDate | 最大可选择日期 | `number` | — |
| formatter | 内容格式化函数 | `(day: CalendarDayItem) => Partial<CalendarDayItem>` | — |
| firstDayOfWeek | 每周起始日期，0 表示星期日 | `number` | — |
| defaultTime | 未指定时分秒时使用的默认时间 | `string \| readonly string[]` | — |
| maxRange | 允许选择的最大范围 | `number` | — |
| allowSameDay | 是否允许范围起止日期相同 | `boolean` | — |
| panelHeight | 面板高度 | `number` | — |
| showPanelTitle | 是否显示面板标题 | `boolean` | — |
| switchMode | 日历切换方式 | `CalendarSwitchMode` | — |
| rangePrompt | 日期范围选择提示文字 | `string` | — |
| timeFilter | 时间选项过滤函数 | `DatetimeFilter` | — |
| timeItemHeight | 时间滚轮行高 | `number` | — |
| timeVisibleItemCount | 时间滚轮可见行数 | `number` | — |
| hideSecond | 是否隐藏秒选项 | `boolean` | — |
| visible | 是否显示选择面板 | `boolean` | — |
| title | 标题内容 | `string` | — |
| confirmText | 确认文案 | `string` | — |
| showConfirm | 是否显示确认按钮 | `boolean` | `true` |
| beforeConfirm | 确认前校验 | `(value: CalendarValue) => boolean \| Promise<boolean>` | — |
| innerDisplayFormat | 选择器内部显示格式 | `( value: number \| null, endpoint: 'start' \| 'end', type: CalendarType, ) => string` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | `false` |
| showTypeSwitch | 是否展示日期类型切换 | `boolean` | `false` |
| shortcuts | 快捷选项列表 | `readonly CalendarShortcut[]` | `[]` |
| confirmLeft | confirmLeft 配置 | `ReactNode` | — |
| confirmRight | confirmRight 配置 | `ReactNode` | — |
| viewClassName | 选择面板类名 | `string` | `''` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| duration | 动画或显示时长，单位 ms | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `true` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `100` |

### CalendarRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| style | 根节点样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | `''` |
| type | 类型 | `CalendarType` | `'date'` |
| disabled | 是否禁用 | `boolean` | — |
| value | 当前值；传入后由调用方更新 | `CalendarValue` | — |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | — |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| immediateChange | 输入时是否立即触发变化 | `boolean` | — |
| minDate | 最小可选择日期 | `number` | — |
| maxDate | 最大可选择日期 | `number` | — |
| formatter | 内容格式化函数 | `(day: CalendarDayItem) => Partial<CalendarDayItem>` | — |
| firstDayOfWeek | 每周起始日期，0 表示星期日 | `number` | — |
| defaultTime | 未指定时分秒时使用的默认时间 | `string \| readonly string[]` | — |
| maxRange | 允许选择的最大范围 | `number` | — |
| allowSameDay | 是否允许范围起止日期相同 | `boolean` | — |
| panelHeight | 面板高度 | `number` | — |
| showPanelTitle | 是否显示面板标题 | `boolean` | — |
| switchMode | 日历切换方式 | `CalendarSwitchMode` | — |
| rangePrompt | 日期范围选择提示文字 | `string` | — |
| timeFilter | 时间选项过滤函数 | `DatetimeFilter` | — |
| timeItemHeight | 时间滚轮行高 | `number` | — |
| timeVisibleItemCount | 时间滚轮可见行数 | `number` | — |
| hideSecond | 是否隐藏秒选项 | `boolean` | — |
| visible | 是否显示选择面板 | `boolean` | — |
| title | 标题内容 | `string` | — |
| confirmText | 确认文案 | `string` | — |
| showConfirm | 是否显示确认按钮 | `boolean` | `true` |
| beforeConfirm | 确认前校验 | `(value: CalendarValue) => boolean \| Promise<boolean>` | — |
| innerDisplayFormat | 选择器内部显示格式 | `( value: number \| null, endpoint: 'start' \| 'end', type: CalendarType, ) => string` | — |
| ellipsis | 是否截断超出范围的文字 | `boolean` | `false` |
| showTypeSwitch | 是否展示日期类型切换 | `boolean` | `false` |
| shortcuts | 快捷选项列表 | `readonly CalendarShortcut[]` | `[]` |
| confirmLeft | confirmLeft 配置 | `ReactNode` | — |
| confirmRight | confirmRight 配置 | `ReactNode` | — |
| viewClassName | 选择面板类名 | `string` | `''` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| duration | 动画或显示时长，单位 ms | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `true` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `100` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CalendarShortcuts | ViewPartProps |
| CalendarRange | ViewPartProps |
| CalendarRangeItem | ViewPartProps |
| CalendarRangeEllipsis | TextPartProps |
| CalendarRangeLine | ViewPartProps |
| CalendarRangeSeparator | ViewPartProps |
| CalendarConfirm | ViewPartProps |
| CalendarConfirmLine | ViewPartProps |
| CalendarConfirmButton | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Calendar.onPickStart | 对应操作发生时触发 | () => void |
| Calendar.onPickEnd | 对应操作发生时触发 | () => void |
| Calendar.onOverRange | 对应操作发生时触发 | () => void |
| Calendar.onVisibleChange | 面板显示状态变化时触发 | (visible: boolean) => void |
| Calendar.onConfirm | 确认选择时触发 | (event: { value: CalendarValue; type: CalendarType }) => void |
| Calendar.onChange | 值发生变化时触发 | (event: { value: CalendarValue }) => void |
| Calendar.onPickChange | 对应操作发生时触发 | (event: { value: CalendarValue }) => void |
| Calendar.onCancel | 取消操作时触发 | () => void |
| Calendar.onOpen | 打开时触发 | () => void |
| Calendar.onClose | 关闭时触发 | () => void |
| Calendar.onShortcutsClick | 对应操作发生时触发 | (event: { item: CalendarShortcut; index: number; }) => CalendarValue \| Promise<CalendarValue> |
| CalendarRoot.onPickStart | 对应操作发生时触发 | () => void |
| CalendarRoot.onPickEnd | 对应操作发生时触发 | () => void |
| CalendarRoot.onOverRange | 对应操作发生时触发 | () => void |
| CalendarRoot.onVisibleChange | 面板显示状态变化时触发 | (visible: boolean) => void |
| CalendarRoot.onConfirm | 确认选择时触发 | (event: { value: CalendarValue; type: CalendarType }) => void |
| CalendarRoot.onChange | 值发生变化时触发 | (event: { value: CalendarValue }) => void |
| CalendarRoot.onPickChange | 对应操作发生时触发 | (event: { value: CalendarValue }) => void |
| CalendarRoot.onCancel | 取消操作时触发 | () => void |
| CalendarRoot.onOpen | 打开时触发 | () => void |
| CalendarRoot.onClose | 关闭时触发 | () => void |
| CalendarRoot.onShortcutsClick | 对应操作发生时触发 | (event: { item: CalendarShortcut; index: number; }) => CalendarValue \| Promise<CalendarValue> |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Calendar.confirmLeft | 自定义区域内容 | ReactNode |
| Calendar.confirmRight | 自定义区域内容 | ReactNode |
| CalendarRoot.confirmLeft | 自定义区域内容 | ReactNode |
| CalendarRoot.confirmRight | 自定义区域内容 | ReactNode |
| CalendarRoot.render | 自定义区域内容 | (state: CalendarRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | () => void |
| close | 关闭面板 | () => void |
| setValue | 调用实例方法 | (value: CalendarValue) => void |

## 数据类型

```tsx
export type CalendarType =
  | 'date'
  | 'dates'
  | 'daterange'
  | 'datetime'
  | 'datetimerange'
  | 'week'
  | 'weekrange'
  | 'month'
  | 'monthrange';

export type CalendarValue = number | readonly (number | null)[] | null;

export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type CalendarDayItem = {
  date: number;
  text: string;
  disabled: boolean;
  type: CalendarDayType;
  topInfo?: string;
  bottomInfo?: string;
  customClass?: string;
};

export type CalendarSwitchMode = 'none' | 'month' | 'year-month';

export type CalendarShortcut = { text: string; [key: string]: unknown };

export type CalendarRootState = NonNullable<
  ReturnType<typeof useCalendarController>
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
| `--cso-ui-calendar-range-bg` | 当前组件 |
| `--cso-ui-comp-divider` | 共享主题 |
| `--cso-ui-disabled-text` | 共享主题 |
| `--cso-ui-font-10` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-font-family` | 共享主题 |
| `--cso-ui-length-16` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-length-40` | 共享主题 |
| `--cso-ui-length-44` | 共享主题 |
| `--cso-ui-length-60` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-soft` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-auxiliary` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |
| `--cso-ui-text-placeholder` | 共享主题 |
| `--cso-ui-text-secondary` | 共享主题 |

## 源代码

[Calendar 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRoot 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarShortcuts 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRange 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRangeItem 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRangeEllipsis 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRangeLine 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarRangeSeparator 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarConfirm 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarConfirmLine 组件源码](./sources/calendar/Calendar.tsx.txt) · [CalendarConfirmButton 组件源码](./sources/calendar/Calendar.tsx.txt) · [示例源码](./sources/calendar/demo.tsx.txt) · [文档源码](./sources/calendar/docs.md.txt)
