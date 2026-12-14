import { e } from './shared.mjs';

// Keep the cross-component contract in one authored source; generated pages are not edited.
const entries = {
  'picker': [true, '用户拖动及惯性滚动跨入新的有效格时轻触感，格内移动和停稳吸附不重复反馈；程序回填、联动重建列、禁用和加载静默。选中值仍按原停稳时机回填，快速滚动受全局minInterval限频，不排队补震。', '<Picker columns={["选项A", "选项B", "选项C"]} enableHapticFeedback hapticFeedbackType="selection" />'],
  'picker-view': [true, '用户拖动及惯性滚动跨入新的有效格时轻触感，格内移动和停稳吸附不重复反馈；程序回填、联动重建列、禁用和加载静默。选中值仍按原停稳时机回填，快速滚动受全局minInterval限频，不排队补震。', '<PickerView columns={["选项A", "选项B", "选项C"]} enableHapticFeedback hapticFeedbackType="selection" />'],
  'datetime-picker': [true, '用户拖动及惯性滚动跨入新的有效格时轻触感，格内移动和停稳吸附不重复反馈；程序回填、联动重建列、禁用和加载静默。选中值仍按原停稳时机回填，快速滚动受全局minInterval限频，不排队补震。', '<DatetimePicker type="datetime" enableHapticFeedback hapticFeedbackType="selection" />'],
  'datetime-picker-view': [true, '用户拖动及惯性滚动跨入新的有效格时轻触感，格内移动和停稳吸附不重复反馈；程序回填、联动重建列、禁用和加载静默。选中值仍按原停稳时机回填，快速滚动受全局minInterval限频，不排队补震。', '<DatetimePickerView type="datetime" enableHapticFeedback hapticFeedbackType="selection" />'],
  'paged-list': [true, '用户手势首次跨过松手刷新阈值，同一次下拉抖动不重复；首次加载、命令刷新、加载更多不反馈。', '<PagedList listId="haptic-list" refreshing={false} onRefresh={() => {}} onLoadMore={() => {}} enableHapticFeedback hapticFeedbackType="selection" />'],
  'index-bar': [true, '主动拖动或点击进入不同索引时反馈；普通列表滚动和重复索引不反馈。', '<IndexBar listId="haptic-index" sections={[]} renderItem={({ item }) => <text>{String(item)}</text>} enableHapticFeedback />'],
  checkbox: [true, '用户有效勾选或取消时反馈；组min/max、readonly、disabled拦截时不反馈。组可统一禁用，子项不能绕过；ref.toggle/toggleAll为程序调用，不反馈。', '<Checkbox name="option" enableHapticFeedback hapticFeedbackType="selection">选择项</Checkbox>'],
  radio: [true, '用户改变有效选中项或允许取消时反馈；组统一控制，重复选择和readonly/disabled不反馈。', '<RadioGroup enableHapticFeedback hapticFeedbackType="selection"><Radio value="a">A</Radio><Radio value="b">B</Radio></RadioGroup>'],
  'select-picker': [true, '用户有效选择时由父组件反馈一次，内部Checkbox/Radio不重复；自动确认模式等待beforeConfirm通过。', '<SelectPicker columns={[{ value: "a", label: "选项A" }]} enableHapticFeedback />'],
  cascader: [true, '选择不同父级时反馈；叶子自动确认等待beforeConfirm通过；异步加载失效、禁用、重复选择不反馈。', '<Cascader options={[{ value: "a", label: "选项A" }]} enableHapticFeedback />'],
  rate: [true, '用户改变有效评分档位时反馈；程序回填、重复、readonly和disabled不反馈。', '<Rate enableHapticFeedback hapticFeedbackType="selection" />'],
  keyboard: [false, '点击键区或右侧栏内可用的按键时请求一次反馈，输入达到长度上限时也可反馈。取消手势、空白占位、禁用或加载中的按键，以及点击标题栏关闭按钮或遮罩均不触发反馈。', '<Keyboard visible enableHapticFeedback />'],
  'input-number': [false, '只在加减按钮或长按步进有效且beforeChange通过后反馈；键盘输入、初始化校正、边界和拒绝不反馈。长按受统一节流限制。', '<InputNumber enableHapticFeedback hapticFeedbackType="selection" />'],
  calendar: [false, '用户有效选择日期或时间时反馈；内嵌时间滚轮不重复反馈。初始化、回填、重复和禁用不反馈。', '<Calendar enableHapticFeedback hapticFeedbackType="selection" />'],
  'calendar-view': [false, '用户有效选择日期或时间时反馈；内嵌时间滚轮统一由CalendarView反馈，避免重复。', '<CalendarView enableHapticFeedback hapticFeedbackType="selection" />'],
  'floating-panel': [false, '用户松手吸附至新档位时反馈；拖动中、取消、保持原档及程序高度更新不反馈。', '<FloatingPanel anchors={[200, 500]} enableHapticFeedback><text>拖动面板</text></FloatingPanel>'],
  'swipe-action': [false, '用户滑动至展开档位时反馈；关闭、取消、ref调用及value回填不反馈。', '<SwipeAction right={<text>操作</text>} enableHapticFeedback><text>左滑操作</text></SwipeAction>'],
  'slide-verify': [false, '完成验证反馈一次；取消或reset不反馈。另可设置successHapticFeedbackType/failureHapticFeedbackType，分别优先于通用类型；未指定时成功light、失败medium。', '<SlideVerify enableHapticFeedback successHapticFeedbackType="light" failureHapticFeedbackType="medium" />'],
  segmented: [false, '用户切换到另一项时反馈，初始化、回填、重复和禁用不反馈。', '<Segmented options={["选项A", "选项B"]} enableHapticFeedback />'],
  tabs: [false, '用户点击或滑动切换到不同页签时反馈；ref.setActive、回填和重复不反馈。', '<Tabs items={[{ name: "a", title: "A" }, { name: "b", title: "B" }]} enableHapticFeedback />'],
  tabbar: [false, '用户切换且beforeChange通过后反馈；重复、初始化、回填和校验失效不反馈。', '<Tabbar items={[{ name: "a", title: "首页" }, { name: "b", title: "我的" }]} enableHapticFeedback />'],
  sidebar: [false, '用户切换且beforeChange通过后反馈；重复、禁用和回填不反馈。', '<Sidebar items={[{ value: "a", label: "选项A" }, { value: "b", label: "选项B" }]} enableHapticFeedback />'],
  'action-sheet': [false, '用户选择可用操作项时反馈；关闭、取消、disabled和loading不反馈。', '<ActionSheet actions={[{ name: "操作" }]} enableHapticFeedback />'],
  popover: [false, '仅mode="menu"选中可用菜单项时反馈一次；打开、关闭、重复点击、disabled和loading不反馈。', '<Popover mode="menu" content={[{ content: "操作" }]} enableHapticFeedback><text>菜单</text></Popover>'],
};

export function addHapticGuides(guides) {
  for (const [id, [enabled, behavior, code]] of Object.entries(entries)) {
    if (!guides[id]) throw new Error(`Missing haptic guide: ${id}`);
    guides[id].examples.push(e('触感反馈', '组件开关与反馈类型', `return ${code};`,
      `enableHapticFeedback默认${enabled}，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。${behavior}需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。`));
  }
}
