# 平台兼容性总表

本表对应 @daisu-ui/ui@0.3.36，由公开 API 文档清单生成。新增组件自动进入表格，特殊能力在 apps/docs/platforms.mjs 维护。可按名称、平台状态或宿主要求筛选。

## 如何理解状态

- “有浏览器示例”表示提供了实现和入口，不表示所有交互都已逐项自动化验收；浏览器回归的具体场景见 CI 报告。
- Android / iOS 默认标记“待目标设备验收”。类型检查、网页预览和插件依赖声明均不能代替真机验证，不将源码实现直接标为原生已支持。
- 当前组件 Bundle 编译目标为 Lynx 4.3，开发类型固定为 @lynx-js/types@4.3.0，组件 peerDependency 接受 ^4.3.0。lynx_view 的 Dart 插件版本不能单独证明实际内置引擎及 XElement 注册已匹配。
- 真机结果按设备和场景单独记录；未列入报告的组件、平台与场景仍待验收。

## 组件与公开 API

| 组件 / 公开导出 | Web | Android | iOS | 宿主与资源要求 |
| --- | --- | --- | --- | --- |
| [Button 按钮](./button.md) · Button | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Icon 图标](./icon.md) · Icon、IconRoot、IconFrame、IconSvg、IconSvgImage | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Text 文本](./text.md) · Text、TextRoot | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Layout 布局](./layout.md) · Row、Col、RowRoot、ColRoot、RowFrame、ColFrame | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Card 卡片](./card.md) · Card、CardRoot、CardHeader、CardTitle、CardDescription、CardContent、CardFooter、CardSeparator | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Cell 单元格](./cell.md) · Cell、CellGroup、CellRoot、CellGroupRoot、CellFrame、CellBorder、CellWrapper、CellMain、CellIcon、CellCopy、CellTitleRow、CellRequired、CellTitle、CellDescription、CellRight、CellValueWrap、CellValue、CellArrow、CellArrowMark、CellGroupFrame、CellGroupTitle、CellGroupHeading、CellGroupValue、CellGroupTitleLine、CellGroupBody | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Divider 分割线](./divider.md) · Divider、DividerRoot、DividerLine、DividerContent、DividerLabel | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Fab 悬浮按钮](./fab.md) · Fab、FabRoot、FabViewport、FabFrame、FabTrigger、FabTriggerMeasure、FabActionContent | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Transition 动画](./transition.md) · Transition | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Resize 监听元素尺寸变化](./resize.md) · Resize、ResizeRoot、ResizeFrame、ResizeContainer | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [ConfigProvider 全局配置](./config-provider.md) · ConfigProvider、useLocale、useUiEnvironment、createHapticAdapter、useHapticFeedback、ConfigRoot、ConfigFrame | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Root Portal 根节点传送门](./root-portal.md) · RootPortal、RootPortalHost、RootPortalHostRoot、RootPortalRoot、PortalTargetPart、PortalScope | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Router 路由](./router.md) · RouterView、RouterProvider、RouteScreen、useRouter、useRoute、useRouterSnapshot、useRouteMatch、createRouter、connectRouterHistory、parseRoutePath、routePath、parseRouterHistoryState、shouldFinishBack | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Navbar 导航栏](./navbar.md) · Navbar、NavbarCapsule、NavbarRoot、NavbarCapsuleRoot、NavbarPlaceholder、NavbarFrame、NavbarContent、NavbarTitle、NavbarTitleText、NavbarCapsuleSlot、NavbarAction、NavbarBackCircle、NavbarRightButton、NavbarRightButtonLabel、NavbarCapsuleFrame、NavbarCapsuleButton、NavbarCapsuleDivider | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Tabbar 标签栏](./tabbar.md) · Tabbar、TabbarRoot、TabbarFrame、TabbarItemPart、TabbarItemBody、TabbarItemTitle、TabbarPlaceholder | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Tab 标签页](./tabs.md) · Tabs、TabsRoot、TabsStandard、TabsStandardHeader、TabsNavScroll、TabsNavTrack、TabsNavItem、TabsNavLabel、TabsLine、TabsMapToggle、TabsMapTitle、TabsMapItems、TabsMapItem、TabsContent、TabsPanels、TabsPane、TabsMapMask | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Segmented 分段器](./segmented.md) · Segmented、SegmentedRoot、SegmentedFrame、SegmentedTrack、SegmentedSlider、SegmentedItem、SegmentedLabel、SegmentedOutlineBorder | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Sidebar 侧边栏](./sidebar.md) · Sidebar、SidebarRoot、SidebarFrame、SidebarItemPart、SidebarIndicator、SidebarIcon、SidebarLabel | 有浏览器示例 | 导航与列表联动待设备验收 | 导航与列表联动待设备验收 | 锚点列表与页面切换分别验证 |
| [IndexBar 索引栏](./index-bar.md) · IndexBar、IndexAnchor、IndexAnchorRoot、IndexAnchorFrame、IndexBarFrame、IndexBarSticky、IndexBarCurrent、IndexBarRail、IndexBarIndex、IndexBarRoot | 有浏览器示例 | 列表/索引手势待设备验收 | 列表/索引手势待设备验收 | 固定行高、列表定位和拖动手势 |
| [Pagination 分页](./pagination.md) · Pagination、PaginationRoot、PaginationFrame、PaginationContent、PaginationArrow、PaginationSize、PaginationCurrent、PaginationSeparator、PaginationTotal、PaginationMessage | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Backtop 回到顶部](./backtop.md) · Backtop、BacktopRoot、BacktopPosition、BacktopFrame、BacktopContent、BacktopText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Tour 漫游](./tour.md) · Tour、TourRoot、TourViewport、TourBlocker、TourHighlight、TourPopover、TourInfo、TourButtons | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [KeyboardScrollView 键盘避让](./keyboard-avoidance.md) · KeyboardProvider、KeyboardScrollView、useKeyboard、useKeyboardAvoidance、KeyboardProviderRoot、KeyboardScrollViewRoot、KeyboardScrollViewport、KeyboardScrollSpace、KeyboardScrollCovered | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Form 表单](./form-detail.md) · Form、FormItem、zodAdapter、FormRoot、FormItemRoot、FormFrame、FormItemFrame、FormItemContent、FormItemPlaceholder、FormItemError | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Rate 评分](./rate.md) · Rate、RateRoot、RateFrame、RateItem、RateEmpty、RateGlyph、RateFill、RateHit | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Switch 开关](./switch.md) · Switch | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Input 输入框](./input.md) · Input、TextFieldRoot、TextFieldFrame、TextFieldBody、TextFieldPrefix、TextFieldEditor、TextFieldTextarea、TextFieldInput、TextFieldMirror、TextFieldMirrorLine、TextFieldClear、TextFieldEye、TextFieldSuffix、TextFieldCount | 有浏览器示例 | 需原生 input 注册，待设备验收 | 需原生 input 注册，待设备验收 | 输入法、合成事件、聚焦、键盘避让 |
| [Textarea 文本域](./textarea.md) · Textarea | 有浏览器示例 | 需原生 textarea 注册，待设备验收 | 需原生 textarea 注册，待设备验收 | 多行高度、字数、输入法与键盘避让 |
| [InputNumber 计数器](./input-number.md) · InputNumber、InputNumberRoot、InputNumberAction、InputNumberHorizontal、InputNumberVertical、InputNumberDivider、InputNumberFrame、InputNumberInner | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Search 搜索框](./search.md) · Search、SearchRoot、SearchGlyph、SearchFrame、SearchBlock、SearchOutline、SearchPrefix、SearchField、SearchEditArea、SearchCover、SearchPlaceholder、SearchClear、SearchInputSuffix、SearchSuffix、SearchCancel | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Checkbox 复选框](./checkbox.md) · Checkbox、CheckboxGroup、CheckboxRoot、CheckboxGroupRoot、CheckboxGroupFrame | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Radio 单选](./radio.md) · Radio、RadioGroup、RadioRoot、RadioGroupRoot、RadioGroupFrame | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Slider 滑块](./slider.md) · Slider、SliderRoot、SliderFrame、SliderExtreme、SliderRail、SliderTrack、SliderFill、SliderMark、SliderMarkLabel、SliderThumb、SliderTooltip、SliderTooltipArrow、SliderHandle、SliderGrip | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Keyboard 虚拟键盘](./keyboard.md) · Keyboard、KeyboardRoot、KeyboardKeyWrap、KeyboardKeyPart、KeyboardFrame、KeyboardHeader、KeyboardTitle、KeyboardClose、KeyboardBody、KeyboardKeys、KeyboardSidebar | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [PasswordInput 密码输入框](./password-input.md) · PasswordInput、PasswordInputRoot、PasswordInputFrame、PasswordInputSecurity、PasswordInputItem、PasswordInputCursor、PasswordInputDot、PasswordInputValue、PasswordInputInfo | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Picker 选择器](./picker.md) · Picker、PickerRoot、PickerToolbar、PickerCancel、PickerTitle、PickerConfirm | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [PickerView 选择器视图](./picker-view.md) · PickerView、PickerViewRoot、PickerColumn、PickerOptionPart、PickerViewFrame、PickerIndicator、PickerColumnsPart、PickerFade、PickerViewLoading | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [SelectPicker 单复选选择器](./select-picker.md) · SelectPicker、SelectPickerRoot、SelectPickerLabel、SelectPickerTextActive、SelectPickerContent、SelectPickerScroll、PickerEmpty、SelectPickerLoading、SelectPickerFooter、SelectPickerFooterLine | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Cascader 级联选择](./cascader.md) · Cascader、CascaderRoot、CascaderConfirm、CascaderContent、CascaderScroll、CascaderOptionPart、CascaderOptionContent、CascaderOptionLabel、CascaderTip、CascaderLoading | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [DatetimePickerView 日期时间选择器视图](./datetime-picker-view.md) · DatetimePickerView、DatetimePickerViewRoot | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [DatetimePicker 日期时间选择器](./datetime-picker.md) · DatetimePicker、DatetimePickerRoot、DatetimePickerToolbar、DatetimePickerCancel、DatetimePickerTitle、DatetimePickerConfirm、DatetimePickerRange、DatetimePickerRangeItem、DatetimePickerRangeLine、DatetimePickerRangeSeparator | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Calendar 日历选择器](./calendar.md) · Calendar、CalendarRoot、CalendarShortcuts、CalendarRange、CalendarRangeItem、CalendarRangeEllipsis、CalendarRangeLine、CalendarRangeSeparator、CalendarConfirm、CalendarConfirmLine、CalendarConfirmButton | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [CalendarView 日历面板](./calendar-view.md) · CalendarView、CalendarViewRoot、CalendarControl、CalendarViewFrame、CalendarControls、CalendarControlSide、CalendarWeekdays、CalendarPanelTitle、CalendarScrollViewport、CalendarScroll、CalendarScrollContent、CalendarTime、CalendarTimeLabel、CalendarTimePicker | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Upload 上传](./upload.md) · Upload、UploadRoot、UploadFrame、UploadPreview、UploadPicture、UploadImage、UploadBorder、UploadStatus、UploadRemove、UploadEvokeSlot、UploadCount | 需调用方 UploadAdapter | 需宿主 UploadAdapter，待设备验收 | 需宿主 UploadAdapter，待设备验收 | 选图、授权、上传、失败/取消均由宿主提供 |
| [ImgCropper 图片裁剪](./img-cropper.md) · ImgCropper、ImgCropperRoot | 选图、裁剪与Canvas导出 | Lynx裁剪与宿主适配器，待设备验收 | Lynx裁剪与宿主适配器，待设备验收 | 默认auto；App与ImageEditor共用imageEditorAdapter |
| [Signature 签名](./signature.md) · Signature、SignatureRoot、SignatureFrame、SignatureContent、SignatureBoard、SignatureFooterPart | 有浏览器示例；PNG 编码 | 笔迹/触摸待设备验收 | 笔迹/触摸待设备验收 | 独立 PNG 编码；不提供通用 Canvas 解码能力 |
| [SlideVerify 滑动验证](./slide-verify.md) · SlideVerify、SlideVerifyRoot、SlideVerifyFrame、SlideVerifyCopy、SlideVerifyTrack、SlideVerifySuccessCopy、SlideVerifyButton | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [NoticeBar 通知栏](./notice-bar.md) · NoticeBar、NoticeBarRoot、NoticeBarFrame、NoticeBarPrefix、NoticeBarSuffix、NoticeBarLabel、NoticeBarViewport、NoticeBarContent | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [SwipeAction 滑动操作](./swipe-action.md) · SwipeAction、SwipeActionRoot、SwipeActionFrame、SwipeTrack、SwipeSide、SwipeBody | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [FloatingPanel 浮动面板](./floating-panel.md) · FloatingPanel、FloatingPanelRoot、FloatingPanelViewport、FloatingPanelFrame、FloatingPanelHeader、FloatingPanelBar、FloatingPanelScroll、FloatingPanelContent | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Popover 气泡](./popover.md) · Popover、PopoverRoot、PopoverMenu、PopoverMenuItemPart、PopoverMenuLine、PopoverMenuIcon、PopoverMenuText、PopoverText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Toast 轻提示](./toast.md) · Toast、ToastRoot、ToastPositionPart、ToastIcon、ToastMsg | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Tooltip 文字提示](./tooltip.md) · Tooltip、TooltipRoot、TooltipText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [DropMenu 下拉菜单](./drop-menu.md) · DropMenu、DropMenuItem、DropMenuItemRoot、DropMenuRoot、DropMenuFrame、DropMenuLayer、DropMenuScroll、DropMenuContent、DropMenuOptions、DropMenuOptionPart、DropMenuOptionCopy、DropMenuOptionLabel、DropMenuOptionTip、DropMenuItemFrame、DropMenuTitle、DropMenuTitleText、DropMenuArrow | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Dialog 对话框](./dialog.md) · Dialog、DialogAction、DialogContainer、DialogBody、DialogHeading、DialogTitle、DialogMessage、DialogActions、DialogInputFrame、DialogError | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [ActionSheet 动作面板](./action-sheet.md) · ActionSheet、ActionSheetRoot、ActionSheetHeader、ActionSheetTitle、ActionSheetPanels、ActionSheetPanelRow、ActionSheetPanelPart、ActionSheetPanelIcon、ActionSheetPanelImage、ActionSheetPanelTitle、ActionSheetActionPart、ActionSheetLine、ActionSheetName、ActionSheetDescription、ActionSheetCancelWrap、ActionSheetCancel、ActionSheetPanelScroll | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Popup 弹出层](./popup.md) · Popup | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Overlay 遮罩层](./overlay.md) · Overlay、OverlayRoot、OverlayContent | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [CountTo 数字滚动](./count-to.md) · CountTo、CountToRoot、CountToAffix、CountToFrame、CountToValue | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [CountDown 倒计时](./count-down.md) · CountDown、CountDownRoot、CountDownFrame、CountDownText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Notify 消息通知](./notify.md) · Notify、NotifyRoot、NotifyAnchor、NotifyBody、NotifyMeasure、NotifyPrefix、NotifyContent、NotifyMessage、NotifyClose | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Circle 环形进度条](./circle.md) · Circle、CircleRoot、CircleFrame、CircleSvg、CircleContent、CircleText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Progress 进度条](./progress.md) · Progress、ProgressRoot、ProgressIcon、ProgressLabel、ProgressFrame、ProgressTrack、ProgressFill | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Loading 加载指示器](./loading.md) · Loading、LoadingRoot、LoadingFrame、LoadingSpinner、LoadingCircle、LoadingInner、LoadingSpoke、LoadingSpokeTip、LoadingDot、LoadingWaveBar、LoadingWaveInner、LoadingLabel、LoadingLabelView | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Empty 缺省提示](./empty.md) · Empty、EmptyRoot、EmptyFrame、EmptyIcon、EmptyTip、EmptyTipView | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [RichText 富文本](./rich-text.md) · RichText、RichTextRoot、RichTextImageAlt、RichTextMissingImage、RichTextLine、RichTextTable、RichTextCell、RichTextMedia、RichTextHr、RichTextList、RichTextLi、RichTextMarker、RichTextLiContent、RichTextBlock、RichTextFrame | 图文可预览；音视频需 browser 后端 | 图文待验收；音视频后端未接入 | 图文待验收；音视频后端未接入 | 注册媒体元素、CORS、自动播放策略 |
| [QRCode 二维码](./qr-code.md) · QrCode、QrCodeRoot、QrCodeFrame、QrCodeSurface、QrCodeSurfaceSvg、QrCodeLogo | SVG；PNG 需 browser 后端 | SVG 待验收；PNG 合成后端未接入 | SVG 待验收；PNG 合成后端未接入 | 外链 Logo/背景内嵌；跨域图像许可 |
| [BarCode 条形码](./bar-code.md) · BarCode、BarCodeRoot、BarCodeFrame、BarCodeSvg、BarCodeLabel、BarCodeMeasure | SVG 展示与导出 | SVG 待设备验收 | SVG 待设备验收 | 导出 SVG data URL，不是 PNG 临时文件 |
| [Table 表格](./table.md) · Table、TableRoot、TableValue、TableBorders、TableHeaderCell、TableLastRow、TableContent、TableHeader、TableFixed、TableFrame、TableMeasures、TableMeasure、TableHorizontal、TableVertical、TableBody | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [ImagePreview 图片预览](./image-preview.md) · ImagePreview、ImagePreviewRoot、ImagePreviewItem、ImagePreviewCustomIndicator、ImagePreviewIndex、ImagePreviewCustomClose、ImagePreviewContent | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [ImageEditor 图片编辑](./image-editor.md) · ImageEditor、createImageEditorAdapter、ImageEditorRoot | Lynx交互和Canvas导出 | Lynx交互与宿主适配器，待设备验收 | Lynx交互与宿主适配器，待设备验收 | auto选择平台；浏览器registerDaisuWebComponents；App提供imageEditorAdapter |
| [MapView 原生地图](./map.md) · MapView、MapPicker、MapLocation、MapViewRoot、MapViewSurface、MapViewFrame、MapViewFallback、MapPickerRoot、MapLocationRoot、MapLocationFrame、MapLocationStage、MapLocationControl、MapLocationAddress、MapLocationName、MapLocationDetail、MapLocationStatus | 高德 JSAPI 2.0 浏览器后端；选址与位置详情示例 | 已实现原生扩展，待实际宿主验收 | 已实现原生扩展，待实际宿主验收 | Web 注册 @daisu-ui/ui/web，需 高德 Web Key/安全配置/域名白名单/网络；原生注册 daisu-map，复用高德 SDK、Key 与隐私状态；统一 GCJ-02 坐标 |
| [Video 原生视频](./video.md) · Video、VideoRoot、VideoSurface、VideoFrame、VideoFallback | HTML5 内嵌播放器 | Lynx 4.3 XElement video，待真机验收 | Lynx 4.3 XElement video，待真机验收 | Web 注册 @daisu-ui/ui/web；原生宿主声明 video 能力 |
| [VideoPreview 视频预览](./video-preview.md) · VideoPreview、VideoPreviewRoot、VideoPreviewStage | 复用 Video；自动选择 HTML5 后端 | 复用 Lynx 4.3 XElement video，待真机验收 | 复用 Lynx 4.3 XElement video，待真机验收 | 默认 auto；原生宿主声明 video 能力；Web 注册 @daisu-ui/ui/web |
| [Swiper 轮播图](./swiper.md) · Swiper、SwiperNav、SwiperIndicator、SwiperNavRoot、SwiperFraction、SwiperDot、SwiperControl、SwiperRoot、SwiperCardViewportPart、SwiperCardContent、SwiperClip、SwiperNative、SwiperTitle、SwiperItemPart、SwiperFrame、SwiperMeasure | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Watermark 水印](./watermark.md) · Watermark、WatermarkRoot、WatermarkFrame、WatermarkTile、WatermarkMark、WatermarkImage、WatermarkImageImage、WatermarkText | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Curtain 幕帘](./curtain.md) · Curtain、CurtainRoot、CurtainContent、CurtainImage | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Sticky 粘性布局](./sticky.md) · Sticky、StickyBox、StickyBoxRoot、StickyRoot、StickyFrame、StickySentinel、StickyContainer、StickyContent、StickyContentMeasure、StickyBoxFrame、StickyBoxMeasure | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [ScrollCoordinator 协调滚动](./scroll-coordinator.md) · ScrollCoordinator | 固定页头与工具栏，保留槽内滚动 | 复用原生滚动协调，待实际宿主验收 | 复用原生滚动协调，待实际宿主验收 | 原生宿主注册 scroll-coordinator 系列元素，容器须有确定高度 |
| [Steps 步骤条](./steps.md) · Steps、Step、StepsRoot、StepsFrame、StepFrame、StepHeader、StepLine、StepIndicator、StepDot、StepCircle、StepNumber、StepContent、StepRoot | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Skeleton 骨架屏](./skeleton.md) · Skeleton、SkeletonRoot、SkeletonFrame、SkeletonContent、SkeletonRowPart、SkeletonCol、SkeletonShimmer | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Img 图片](./img.md) · Img、ImgRoot、ImgFrame、ImgImage、ImgPlaceholder | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Grid 宫格](./grid.md) · Grid、GridItem、GridRoot、GridItemRoot、GridFrame、GridItemFrame、GridItemContent、GridItemIcon、GridItemText、GridItemLabel、GridLineTop、GridLineRight | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [SortButton 排序按钮](./sort-button.md) · SortButton、SortButtonRoot、SortButtonArrow、SortButtonCaret、SortButtonFrame、SortButtonTitle、SortButtonArrows、SortButtonIndicator | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Collapse 折叠面板](./collapse.md) · Collapse、CollapseViewMore、CollapseRoot、CollapseItemRoot、CollapseViewMoreRoot、CollapseItemFrame、CollapseHeader、CollapseIcon、CollapseIconView、CollapseTitle、CollapseChevron、CollapseRegion、CollapseBody、CollapseFrame、CollapseViewMoreFrame、CollapseViewMoreText、CollapseViewMoreAction | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Avatar 头像](./avatar.md) · Avatar、AvatarGroup、AvatarGroupRoot、AvatarImagePart、AvatarText、AvatarIcon、AvatarFrame、AvatarGroupFrame、AvatarRoot | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Badge 徽标](./badge.md) · Badge、BadgeRoot、BadgeFrame、BadgeContent、BadgeLabel | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Gap 间隔槽](./gap.md) · Gap、GapRoot | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [PagedList 分页列表](./paged-list.md) · PagedList、PagedListItem、PagedListRoot、DataListBody | 单列/多列/瀑布流；MTS触摸/鼠标驱动 | App默认原生刷新；MTS可选且有慢帧开销，须目标设备验收 | App默认原生刷新；MTS可选且有慢帧开销，须目标设备验收 | 默认自有native列表；App原生刷新，Web MTS；App选择MTS须pluginReactLynx.enableNewGesture=true；唯一listId、固定高度；两端手势输入不同，须分别验收 |
| [loadmore 加载更多](./loadmore.md) · Loadmore、LoadmoreRoot、LoadmoreText、LoadmoreFrame、LoadmoreRetry | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [Tag 标签](./tag.md) · Tag、TagRoot、TagInput、TagGlyph、TagFrame、TagBorder、TagContent、TagLabel、TagIcon、TagClose | 有浏览器示例 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [轻量控件](./compact-controls.md) · EmptyState、EmptyStateRoot、EmptyStateFrame、EmptyMark、EmptyMarkLine、EmptyTitle、EmptyDescription、EmptyAction | 组合示例与类型检查 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [工具与按压反馈](./utilities.md) · usePressState、calendarValues、calendarWeekNumber、datetimeLabel、datetimePad、swiperIndex | 组合示例与类型检查 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [浏览器能力注册](./web-registration.md) · registerDaisuWebComponents、registerRichTextMedia、registerImgCropper、registerImageEditor、registerQrCodeExport、registerMapElement、registerVideoElement | 仅浏览器宿主入口 | 不适用；不注册原生元素 | 不适用；不注册原生元素 | 挂载 lynx-view 前注册，不能放入原生 Bundle |
| [Primitives 与 Parts](./primitives.md) · ButtonRoot、ButtonLabel、ButtonIcon、ButtonLoading、useButtonState、SwitchRoot、SwitchTrack、SwitchThumb、SwitchLabel、useSwitchState、Presence、PopupRoot、PopupBackdrop、PopupContent、PopupClose、PopupAnchor、PopupHeader、PopupTitle、PopupBody、usePopupState、DialogRoot、DialogInput、DialogConfirm、DialogCancel、DialogClose、useDialogState、SectionTitleRoot、SectionTitleEyebrow、SectionTitleHeading、SectionTitleDescription | 组合示例与类型检查 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |
| [完整 Motion](./motion.md) · SharedTransition、animateStyles、usePressMotion、animate、stagger、motionValue、spring、springValue、mix、progress、mapValue、clamp、transformValue、styleEffect、useMotionValueRef、useMotionValueRefEvent | 组合示例与类型检查 | 源码实现，待目标设备验收 | 源码实现，待目标设备验收 | Lynx 4.3 编译目标；实际宿主元素及渲染后端需匹配 |

## 真机验收记录

PagedList 的 Android 物理下拉、失败回弹与同设备性能对照见 [0.3.17 Android 回归报告](https://github.com/DaisSu-UI/daisu-ui/blob/main/docs/quality/paged-list-android-2026-12-08.md)。这份 Explorer 报告不代表 iOS 或 Flutter 宿主验收通过。

消费项目应记录 UI 精确版本、Bundle 哈希、Lynx 原生引擎版本、lynx_view 与平台插件锁定版本、设备/系统、场景、结果、日期及报告链接。按设备和场景分别记录；已通过的 Android 测试不能自动推广为 iOS 通过。

建议至少验证：中文输入与回填、系统键盘避让、RootPortal 弹层与返回键、侧滑及列表手势冲突、长列表与刷新、媒体关闭释放、图片权限与跨域导出、深色模式和大字体。

## 接入与排查

- [浏览器完整接入](./web-quickstart.md)
- [Flutter 接入](./flutter-quickstart.md)
- [平台适配](./platforms.md)
- [浏览器能力注册](./web-registration.md)
