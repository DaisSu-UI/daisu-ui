# 触感反馈与组件参数

核对日期：2026-12-10。华为HarmonyOS组件参考页面由浏览器动态加载，本次直接获取页面未获得接口正文；以下接口事实由OpenHarmony官方docs仓库的ArkUI源码文档核对，不能把OpenHarmony版本号等同于当前Lynx能力或已完成HarmonyOS宿主适配。

| 官方组件 | 已核对公开参数 | 官方源码标记 | Daisu对应组件 |
| --- | --- | --- | --- |
| Slider | enableHapticFeedback(enabled: boolean)，默认true | API18+ | Slider |
| TextPicker | enableHapticFeedback(enable: Optional<boolean>)，默认true | API18+ | PickerView / Picker |
| DatePicker | enableHapticFeedback(enable: Optional<boolean>)，默认true | API18+ | DatetimePickerView / DatetimePicker的日期模式 |
| TimePicker | enableHapticFeedback(enable: boolean)，默认true；API18增加Optional重载 | API12+ / 18+ | DatetimePickerView / DatetimePicker的时间模式 |

来源：[华为Slider参考](https://developer.huawei.com/consumer/cn/doc/harmonyos-references/ts-basic-components-slider)、[OpenHarmony Slider](https://github.com/openharmony/docs/blob/master/zh-cn/application-dev/reference/apis-arkui/arkui-ts/ts-basic-components-slider.md#enablehapticfeedback18)、[TextPicker](https://github.com/openharmony/docs/blob/master/zh-cn/application-dev/reference/apis-arkui/arkui-ts/ts-basic-components-textpicker.md#enablehapticfeedback18)、[DatePicker](https://github.com/openharmony/docs/blob/master/zh-cn/application-dev/reference/apis-arkui/arkui-ts/ts-basic-components-datepicker.md#enablehapticfeedback18)、[TimePicker](https://github.com/openharmony/docs/blob/master/zh-cn/application-dev/reference/apis-arkui/arkui-ts/ts-basic-components-timepicker.md#enablehapticfeedback12)。原文还要求平台硬件支持及ohos.permission.VIBRATE；本项目Flutter Android/iOS使用各自系统触感接口，不复制鸿蒙权限配置。

Switch同样提供组件级触感开关：只在beforeChange通过后发出有效切换事件时反馈。它属于Daisu项目适配；本次未从已读取的Toggle文档确认同名API，不将该扩展冒称华为接口。

## 接入范围与默认值

| 默认 | 组件 | 用户反馈节点 |
| --- | --- | --- |
| true | Switch、Slider、Picker/PickerView、DatetimePicker/View | 有效切换、刻度或滚轮选项变化 |
| true | PagedList | 一次下拉首次越过释放刷新阈值；抖动不重复 |
| true | IndexBar | 主动拖动/点击进入另一索引，普通滚动不反馈 |
| true | Checkbox/Group、Radio/Group | 用户有效勾选/取消；组限制和只读/禁用拦截后不反馈 |
| true | SelectPicker、Cascader | 用户有效选项变化，自动确认等待校验通过 |
| true | Rate | 用户有效评分变化 |
| false | InputNumber | 加减按钮有效步进且校验通过，键盘录入不反馈 |
| false | Calendar/View | 用户有效日期/时间选择 |
| false | FloatingPanel | 松手吸附新档位 |
| false | SwipeAction | 手势展开吸附到位 |
| false | SlideVerify | 验证成功/失败，可分别配置类型；取消不反馈 |
| false | Segmented、Tabs、Tabbar、Sidebar | 用户有效导航切换；有beforeChange时等待通过 |
| false | ActionSheet、Popover菜单 | 用户选择有效操作项，关闭/取消不反馈 |

上述新增范围是项目适配，默认true也必须先注入适配器并遵守宿主偏好。普通Button、Cell、弹窗开关、普通滚动、图片翻页、播放控制和逐字输入未自动增加震动。

## Daisu公开配置

根部通过`ConfigProvider.hapticAdapter`注入执行能力，`hapticFeedback={{enabled:true,minInterval:80}}`设置作用域策略。没有适配器时安全跳过；显式null禁用，undefined继承；RootPortal继承来源配置。祖先enabled=false不能被子组件重开，Flutter设置页的震动开关始终具有最终决定权。

所有接入组件公开`enableHapticFeedback?:boolean`（默认值见下表）、`hapticFeedbackType?:'selection'|'light'|'medium'|'heavy'`（默认selection）。类型和80ms共享节流是Daisu跨平台适配策略，不宣称来自华为原表。适配器稳定引用，快速重复反馈丢弃，不在稍后补震。业务可以逐组件配置：

```tsx
<Switch enableHapticFeedback hapticFeedbackType="selection" />
<Slider step={10} enableHapticFeedback hapticFeedbackType="selection" />
<Picker columns={options} enableHapticFeedback={false} />
<DatetimePicker type="date" enableHapticFeedback hapticFeedbackType="light" />
```

仅在用户操作使有效刻度/选中项变化时触发。初次渲染、程序回填、联动重建列、打开关闭弹窗、重复选择当前项及disabled/loading均不应补震。日期/时间复用底层PickerView，一次有效变化只触发一层，外层不重复反馈；滑动条覆盖拖动、点击轨道和可访问性调节。反馈在后台事件调用，不阻塞业务状态，MTS需要runOnBackground转发。普通Button、弹窗开关和表格外控件未自动接入，不以“遵循华为”为由给所有点击加震动。

Picker与DatetimePicker共用PickerView的逐格触感：用户拖动及松手后惯性滚动跨到新的有效格时触发，选中值仍在停稳后回填。格内滚动、停稳吸附和日期联动校正不重复反馈；程序回填及其滚动尾帧、禁用与loading静默。快速滚动受共享minInterval（默认80ms）限频，跳过的格子不排队补震。日期/时间只触发底层一层反馈，外层不重复。

Demo根部一次注入适配器，各独立详情共用宿主桥；ConfigProvider独立Demo提供全局开关、组件开关、四类反馈及Switch/Slider/PickerView/DatetimePickerView实测入口。Flutter现有全局开关默认关闭；开启后才能测试真实硬件。主工程消费新增API需要正式UI发版并升级依赖；本版本为UI0.3.20；业务工程需从registry升级精确依赖后接入，不替换消费端node_modules或导入兄弟仓库源码。Web主线程从`@daisu-ui/ui/web`导入createBrowserHapticAdapter，经应用桥转发Worker请求；不支持或浏览器拒绝时安全跳过，不承诺Safari震动。

组件组与子项只执行一层反馈。SelectPicker内部关闭Checkbox/Radio反馈，由外层处理；Calendar时间滚轮由CalendarView处理。ref.toggle、toggleAll、Tabs.setActive及程序高度/值回填保持静默。异步校验途中关闭组件或全局触感，延迟通过也不会补震。SlideVerify允许successHapticFeedbackType/failureHapticFeedbackType分别覆盖成功/失败类型；未指定通用类型时默认light/medium。

模型测试、类型检查和Web构建不等于Android/iOS真机触感、帧率或滚动验收。
