# CalendarView 日历面板

日历面板在页面中直接展示月份与日期，支持单日、范围以及日期禁用。

```tsx
import { CalendarView } from '@daisu-ui/ui';
import { CalendarViewRoot, CalendarControl, CalendarViewFrame, CalendarControls, CalendarControlSide, CalendarWeekdays, CalendarPanelTitle, CalendarScrollViewport, CalendarScroll, CalendarScrollContent, CalendarTime, CalendarTimeLabel, CalendarTimePicker } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 单日选择

设置 `type="date"` 使用单日模式，`value` 指定日期，`onChange` 获取选择结果。日期只挂载附近行，细小滚动不重复生成日期；Demo 面板接近视口后分批加载；原生观察回调缺失时在延迟后逐个补齐，避免只有首个面板显示。

```tsx
<CalendarView
  value={Date.now()}
  type="date"
  onChange={(event) => {
    'background only';
    console.log(event.value);
  }}
/>
```

## 组件变体

### 日期范围

设置 `type="daterange"` 选择开始日期和结束日期。

```tsx
<CalendarView type="daterange" />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户有效选择日期或时间时反馈；内嵌时间滚轮统一由CalendarView反馈，避免重复。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<CalendarView enableHapticFeedback hapticFeedbackType="selection" />
```

## Attributes 属性

### CalendarView

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `CalendarType` | `'date'` |
| minDate | 最小可选择日期 | `number` | — |
| maxDate | 最大可选择日期 | `number` | — |
| firstDayOfWeek | 每周起始日期，0 表示星期日 | `number` | `0` |
| defaultTime | 未指定时分秒时使用的默认时间 | `string \| readonly string[]` | — |
| maxRange | 允许选择的最大范围 | `number` | — |
| allowSameDay | 是否允许范围起止日期相同 | `boolean` | `false` |
| value | 当前值；传入后由调用方更新 | `CalendarValue` | — |
| disabled | 是否禁用 | `boolean` | — |
| panelHeight | 面板高度 | `number` | `316` |
| showPanelTitle | 是否显示面板标题 | `boolean` | `true` |
| switchMode | 日历切换方式 | `CalendarSwitchMode` | `'none'` |
| rangePrompt | 日期范围选择提示文字 | `string` | — |
| formatter | 内容格式化函数 | `(day: CalendarDayItem) => Partial<CalendarDayItem>` | — |
| timeFilter | 时间选项过滤函数 | `DatetimeFilter` | — |
| timeItemHeight | 时间滚轮行高 | `number` | `44` |
| timeVisibleItemCount | 时间滚轮可见行数 | `number` | `3` |
| hideSecond | 是否隐藏秒选项 | `boolean` | `false` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### CalendarViewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| type | 类型 | `CalendarType` | `'date'` |
| minDate | 最小可选择日期 | `number` | — |
| maxDate | 最大可选择日期 | `number` | — |
| firstDayOfWeek | 每周起始日期，0 表示星期日 | `number` | `0` |
| defaultTime | 未指定时分秒时使用的默认时间 | `string \| readonly string[]` | — |
| maxRange | 允许选择的最大范围 | `number` | — |
| allowSameDay | 是否允许范围起止日期相同 | `boolean` | `false` |
| value | 当前值；传入后由调用方更新 | `CalendarValue` | — |
| disabled | 是否禁用 | `boolean` | — |
| panelHeight | 面板高度 | `number` | `316` |
| showPanelTitle | 是否显示面板标题 | `boolean` | `true` |
| switchMode | 日历切换方式 | `CalendarSwitchMode` | `'none'` |
| rangePrompt | 日期范围选择提示文字 | `string` | — |
| formatter | 内容格式化函数 | `(day: CalendarDayItem) => Partial<CalendarDayItem>` | — |
| timeFilter | 时间选项过滤函数 | `DatetimeFilter` | — |
| timeItemHeight | 时间滚轮行高 | `number` | `44` |
| timeVisibleItemCount | 时间滚轮可见行数 | `number` | `3` |
| hideSecond | 是否隐藏秒选项 | `boolean` | `false` |
| immediateChange | 输入时是否立即触发变化 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CalendarControl | ViewPartProps |
| CalendarViewFrame | ViewPartProps |
| CalendarControls | ViewPartProps |
| CalendarControlSide | ViewPartProps |
| CalendarWeekdays | ViewPartProps |
| CalendarPanelTitle | TextPartProps |
| CalendarScrollViewport | ViewPartProps |
| CalendarScroll | ScrollPartProps |
| CalendarScrollContent | ViewPartProps |
| CalendarTime | ViewPartProps |
| CalendarTimeLabel | ViewPartProps |
| CalendarTimePicker | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| CalendarView.onChange | 值发生变化时触发 | (event: { value: CalendarValue }) => void |
| CalendarView.onOverRange | 对应操作发生时触发 | () => void |
| CalendarView.onPickStart | 对应操作发生时触发 | () => void |
| CalendarView.onPickEnd | 对应操作发生时触发 | () => void |
| CalendarViewRoot.onChange | 值发生变化时触发 | (event: { value: CalendarValue }) => void |
| CalendarViewRoot.onOverRange | 对应操作发生时触发 | () => void |
| CalendarViewRoot.onPickStart | 对应操作发生时触发 | () => void |
| CalendarViewRoot.onPickEnd | 对应操作发生时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| CalendarViewRoot.render | 自定义区域内容 | (state: CalendarViewRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| scrollIntoView | 调用实例方法 | () => void |
| getSelected | 调用实例方法 | () => CalendarValue |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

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

export type CalendarSwitchMode = 'none' | 'month' | 'year-month';

export type CalendarDayItem = {
  date: number;
  text: string;
  disabled: boolean;
  type: CalendarDayType;
  topInfo?: string;
  bottomInfo?: string;
  customClass?: string;
};

export type CalendarViewRootState = NonNullable<
  ReturnType<typeof useCalendarViewController>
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

[CalendarView 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarViewRoot 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarControl 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarViewFrame 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarControls 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarControlSide 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarWeekdays 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarPanelTitle 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarScrollViewport 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarScroll 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarScrollContent 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarTime 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarTimeLabel 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [CalendarTimePicker 组件源码](./sources/calendar-view/CalendarView.tsx.txt) · [示例源码](./sources/calendar-view/demo.tsx.txt) · [文档源码](./sources/calendar-view/docs.md.txt)
