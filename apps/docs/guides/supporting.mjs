import { g, e } from "./shared.mjs";

export default {
  'keyboard-avoidance': {
    ...g('KeyboardScrollView 统一处理 Input、Textarea、InputNumber 和 Search 的键盘避让。页面或弹层必须有明确的可用高度；无需逐字段配置 avoidKeyboard / softInputMode。只适用于纵向滚动。0.3.3 新增。', 'KeyboardProvider KeyboardScrollView useKeyboard useKeyboardAvoidance KeyboardProviderRoot KeyboardScrollViewRoot KeyboardScrollViewport KeyboardScrollSpace KeyboardScrollCovered',
      e('表单内容', '仅滚动内容区域', `return <KeyboardProvider><ConfigProvider><view style={{ height: '600px', display: 'flex', flexDirection: 'column' }}><Navbar title="编辑" /><KeyboardScrollView><Input placeholder="名称" /><Textarea placeholder="说明" /></KeyboardScrollView><Button label="保存" /></view></ConfigProvider></KeyboardProvider>;`, '默认 mode="content"，增加可滚动空白并仅滚动被遮挡距离；键盘收起后恢复最初滚动位置。Navbar 和底部按钮放在视口之外。'),
      e('筛选弹层', '按钮允许被键盘覆盖', `return <KeyboardProvider><ConfigProvider><Popup show position="bottom" title="筛选"><view style={{ display: 'flex', flexDirection: 'column', maxHeight: '500px' }}><KeyboardScrollView mode="overlay" flexible={false}><Input placeholder="关键词" /></KeyboardScrollView><Button label="查询" /></view></Popup></ConfigProvider></KeyboardProvider>;`, 'overlay 固定原有外框，仅缩小键盘上方可见滚动区，覆盖区放在 scroll-view 外；不会把按钮推到键盘上方。Popup 本身不可同时设置键盘上移。')),
    details: `## API 与宿主接入\n\nKeyboardProvider 创建独立作用域，通常包在应用最外层。ConfigProvider 也提供默认作用域；嵌套 ConfigProvider 与原生 RootPortal 会继承来源作用域，显式嵌套 KeyboardProvider 才隔离。\n\nKeyboardScrollView 的 mode 为 content（默认）或 overlay；flexible 默认为 true，填满父级 Flex 剩余空间，内容自适应弹层使用 false。其余属性透传给原生 scroll-view，className/style 作用在滚动节点。内容间隔为 12 CSS px，测量节流 32ms，失效的异步测量不会滚动新焦点或已卸载视口。避免嵌套多个纵向滚动视口。\n\nuseKeyboard() 返回 height（CSS px）、visible 和 reset()。宿主报告键盘已隐藏时调用 reset；reset 只清理布局状态，不关闭系统键盘。宿主键盘关闭订阅由业务实现，UI 不依赖 Flutter 协议。Android 原生高度按 SystemInfo.pixelRatio 转换；iOS 与 browserMedia=true 的 H5 使用 CSS px。H5 自定义宿主须注入 browserMedia=true。\n\n固定搜索框或 Dialog 可在外层组件顶层调用 useKeyboardAvoidance()，将返回值传给 ConfigProvider.keyboardAvoidance。该 Hook 与 useKeyboard 必须处于同一 Provider 内，不在创建 Provider 的组件自身读取其后代作用域。KeyboardScrollView 的内部作用域会覆盖该 fallback。纯 Popup 的上移策略、保存按钮布局、业务字段仍由应用容器决定。\n\n## 验收边界\n\n自动测试覆盖单位换算、过期测量、键盘收起恢复、三类输入、覆盖式布局、独立作用域与原生 Portal 继承。浏览器无法证明 Android 键盘效果；原生 IME 回归单独执行。`,
  },
  primitives: g(
    '0.2.0 正式版接口：全部组件已经拆分共享行为 Root 与结构 Parts。完整清单、删除接口和验收边界见[组件分层与迁移](../../../docs/architecture/components.md)。只使用实际导出的名称。根入口继续提供 Daisu 默认主题组合；Primitives 入口不自动加载样式。',
    'ButtonRoot ButtonLabel ButtonIcon ButtonLoading useButtonState SwitchRoot SwitchTrack SwitchThumb SwitchLabel useSwitchState Presence PopupRoot PopupBackdrop PopupContent PopupClose PopupAnchor PopupHeader PopupTitle PopupBody usePopupState DialogRoot DialogInput DialogConfirm DialogCancel DialogClose useDialogState',
    e('按钮组合', '无样式按钮', 'return <ButtonRoot className="custom-button" accessibilityLabel="提交" onTap={() => { \'background only\'; console.log("提交"); }}><ButtonIcon className="custom-button-icon"><text>+</text></ButtonIcon><ButtonLoading className="custom-button-loading"><text>…</text></ButtonLoading><ButtonLabel className="custom-button-label">提交</ButtonLabel></ButtonRoot>;', '自行定义 custom-button 的布局、尺寸、颜色和按压样式。Root 与 Parts 暴露 ui-active、ui-disabled、ui-loading；加载期间隐藏 ButtonIcon，显示 ButtonLoading，并阻止重复提交。'),
    e('开关组合', '无样式开关', 'const [value, setValue] = useState(false); return <SwitchRoot value={value} onChange={event => { \'background only\'; setValue(Boolean(event.value)); }} className="custom-switch" accessibilityLabel="消息通知"><SwitchTrack className="custom-switch-track" /><SwitchThumb className="custom-switch-thumb" /></SwitchRoot>;', '布局及运动由自定义样式决定。Root 与 Parts 同步 ui-checked、ui-disabled、ui-loading 和 ui-active；异步守卫归 Root 管理。'),
    e('弹层组合', '无样式弹出层', 'const [show, setShow] = useState(false); return <><Button label="打开" onTap={() => { \'background only\'; setShow(true); }} /><PopupRoot show={show} onChange={setShow}><PopupBackdrop className="custom-backdrop" /><PopupAnchor className="custom-anchor"><PopupContent className="custom-panel"><PopupTitle className="custom-title">标题</PopupTitle><PopupClose accessibilityLabel="关闭"><ButtonLabel>关闭</ButtonLabel></PopupClose></PopupContent></PopupAnchor></PopupRoot></>;', 'custom-backdrop 必须覆盖视口；custom-anchor 决定位置并使用 usePopupState().layer + 1。每个 PopupRoot 保持一个 PopupContent，离场完成后释放堆叠；嵌套或 rootPortal 延续原生 portal 协议。'),
  ),
  motion: g(
    '使用完整 @lynx-js/motion，未使用 Motion Mini。@daisu-ui/ui/motion 导出官方数值、颜色、关键帧、序列、派生值和样式绑定 API，以及 Daisu 的按压组合 Hook。官方 API 在主线程调用；不提供浏览器 motion.div、hover、scroll 等未经 Lynx 适配的 API。主线程每帧更新不经过 React 状态。元素动画使用 animateStyles：由完整 Motion 插值并通过 Lynx setStyleProperties 写入，避开官方 DOM 适配器在 H5 上的 instanceof 差异。官方 animate 的 MotionValue / 数值 / 对象 / 序列接口继续完整导出；不要把浏览器 DOM 手势 API 当成 Lynx 能力。',
    'SharedTransition animateStyles usePressMotion animate stagger motionValue spring springValue mix progress mapValue clamp transformValue styleEffect useMotionValueRef useMotionValueRefEvent',
    e('共享元素转场', '卡片展开详情与返回', `const cover = 'cover.jpg'; const [show, setShow] = useState(false); return <RootPortalHost><SharedTransition show={show} onShowChange={setShow} sourceRadius={20} duration={{ enter: 400, leave: 300 }} easing={{ enter: [0.22, 1, 0.36, 1], leave: "easeInOut" }} waitForReady source={<view><image defer-src-invalidation src={cover} style={{ width: '100%', aspectRatio: 1.65 }} /><text>湖畔的慢时光</text></view>}>{({ entered, onReady }) => <view><image defer-src-invalidation bindload={onReady} binderror={onReady} src={cover} style={{ width: '100%', aspectRatio: 1.65 }} /><text>湖畔的慢时光</text><Transition show={entered} name="fade"><text>详情内容</text></Transition><Button label="返回" onTap={() => { 'background only'; setShow(false); }} /></view>}</SharedTransition></RootPortalHost>;`, 'SharedTransition 从 @daisu-ui/ui/motion 导入，其他组件从 @daisu-ui/ui 导入。仅适用于同一个 LynxView 内，RootPortalHost 放在无变换、无裁剪的页面根部。source 保持挂载，点击请求 onShowChange(true)，过渡层始终覆盖源卡片；源节点保持绘制以避免返回时重新解码和透明度交接闪烁。返回前重新测量；源节点不存在或移出视口时降级淡出。source 与详情的图片、标题和内边距应一致，详情滚动容器在 entered=false 时设置 scroll-top=0；entered 可用于正文淡入。默认进入 400ms、退出 300ms，使用主线程 Motion 和非对称缓动。easing 可传 linear/easeIn/easeOut/easeInOut、四元贝塞尔数组，或 { enter, leave } 分别设置；未设置的方向保持默认展开 [0.22,1,0.36,1]、收回 [0.32,0,0.2,1]。数组必须恰好四个有限数字且全部在 [0,1]，避免越界回弹露出源卡片；非法值按方向回退默认值，不影响另一方向。duration/easing 在每次动画启动时读取，运行中修改不会重启动画，下次转场生效。支持中断、卸载和 ConfigProvider 减少动态效果。只插值单个过渡层的尺寸、位移和圆角，不缩放文字；图片使用 defer-src-invalidation 保留已解码帧；waitForReady=true 时，children 获得的 onReady 应绑定详情图 bindload/binderror，准备期间保留源卡片，最长等待 1200ms。尺寸动画仍有布局开销，不能把该效果等同于原生 Activity、地图或视频共享转场。'),
    e('元素动画', '跨端样式写入', 'const node = useMainThreadRef<MainThread.Element | null>(null); const snapshot = useMainThreadRef<MotionStyleSnapshot>({ x: 0, scale: 1 }); function play() { \'main thread\'; if (node.current) animateStyles(node.current, { x: [0, 48, 0], scale: [1, 1.08, 1], backgroundColor: ["#236fd4", "#a855f7", "#236fd4"] }, { duration: 1.1 }, snapshot.current); } return <view main-thread:ref={node} main-thread:bindtap={play} style={{ width: "180px", height: "44px", backgroundColor: "#236fd4" }}><text>播放</text></view>;', 'animateStyles 的 duration 使用秒；返回完整 Motion 的播放控制器。snapshot 须来自主线程 ref，以便中断后从当前位置继续；关闭或卸载停止旧控制器。Presence 与按压反馈复用这一条路径。'),
    e('按压反馈', 'Primitive 与完整 Motion 组合', 'const press = usePressMotion(true); return <ButtonRoot viewProps={press} className="custom-motion-button" accessibilityLabel="确认"><ButtonLabel>确认</ButtonLabel></ButtonRoot>;', 'usePressMotion 返回主线程 ref 和触摸处理器；释放及取消回弹，重复 move 不重启动画，卸载停止动画。动画使用根节点的 transform / opacity，业务位移与透明度放在外层。motion.enabled=false 完全关闭反馈；motion.reducedMotion=true 使用 100ms 透明度反馈，不再缩放或弹跳。'),
    e('进出动画', '完整 Motion Presence', 'const [show, setShow] = useState(true); return <><Button label="切换" onTap={() => { \'background only\'; setShow(old => !old); }} /><Presence show={show} initial={{ opacity: 0, transform: "scale(.9)" }} enter={{ opacity: 1, transform: "scale(1)" }} exit={{ opacity: 0, transform: "scale(.9)" }} duration={240} style={{ width: "160px", height: "80px" }}><text>内容</text></Presence></>;', 'initial 使用原生 CSS 属性；enter/exit 接收 Motion targets。动画完成后调用生命周期；中断和卸载取消旧结果。主线程完成后回到后台提交隐藏状态；不使用固定定时器猜测动画完成。'),
  ),
  "paged-list": g(
    "PagedList 在官方 @lynx-js/lynx-ui FeedList 上提供原生下拉刷新和触底通知。默认刷新头使用本地 Loading，不请求第三方图片；可用 refreshHeader 传入自定义 ReactElement。它不负责请求、分页、错误、去重或结束状态。listId 必须在当前页面及保活场景中唯一，父容器须有明确高度；children 和 footer 应按 FeedList 约定提供带稳定 item-key 的 list-item，不要嵌套另一个纵向滚动容器。",
    "PagedList",
    e(
      "基础用法",
      "刷新、加载更多与底部状态",
      `const listRef = useRef<FeedListRef | null>(null); const [refreshing, setRefreshing] = useState(false); const [items, setItems] = useState([1, 2, 3]); const loading = useRef(false); const refresh = () => { 'background only'; if (loading.current) return; loading.current = true; setRefreshing(true); }; useEffect(() => { if (!refreshing) return; const timer = setTimeout(() => { setItems([1, 2, 3]); loading.current = false; setRefreshing(false); }, 200); return () => clearTimeout(timer); }, [refreshing]); const loadMore = () => { 'background only'; if (loading.current || items.length >= 9) return; setItems(previous => [...previous, previous.length + 1]); }; return <view style={{ height: '480px', display: 'flex', flexDirection: 'column' }}><PagedList listId="guide-paged-list" listRef={listRef} refreshing={refreshing} onRefresh={refresh} onLoadMore={loadMore} footer={<list-item item-key="footer"><Loadmore state={items.length >= 9 ? 'finished' : undefined} /></list-item>}>{items.map(item => <list-item key={item} item-key={String(item)}><text>{item}</text></list-item>)}</PagedList></view>;`,
      "示例用可清理的定时器模拟异步刷新，仅操作本地数据。业务请求由调用方在回调中执行，并以 loading / hasMore 防重和判断结束；刷新回调须设置 refreshing=true，在 finally 中恢复 false，否则原生刷新头不能正确结束。初次加载不等同于下拉刷新。footer 为必填，可传 null。listRef 类型从 @lynx-js/lynx-ui 导入。",
    ),
  ),
  "compact-controls": g(
    "EmptyState 提供简洁的空状态组合；图片与插槽场景使用 [Empty](empty.md)。",
    "EmptyState",
    e(
      "基础用法",
      "空状态与重试",
      `return <EmptyState title="暂无记录" description="请调整条件后重试" actionLabel="重试" onAction={() => { 'background only'; console.log('重试'); }} />;`,
      "默认标题为“暂无数据”。仅设置 actionLabel 时显示按钮，点击调用 onAction；它不会自动重新请求数据，也不支持 Empty 的图片和插槽属性。",
    ),

  ),
  utilities: g(
    "这些函数从 @daisu-ui/ui/utils 导入。日期工具按设备本地时区处理毫秒时间戳，不负责校验业务日期范围。CalendarValue 是 number | readonly (number | null)[] | null；DatetimePickerValue 是 number | string；DatetimePickerType 为 datetime / date / year-month / time / year。usePressState 是 Hook，必须在组件顶层调用；不要将返回函数用于 main-thread 事件。",
    "usePressState calendarValues calendarWeekNumber datetimeLabel datetimePad swiperIndex",
    e(
      "交互用法",
      "按压反馈",
      `const { pressed, start, end } = usePressState(true); return <view bindtouchstart={start} bindtouchend={end} bindtouchcancel={end} style={{ opacity: pressed ? 0.6 : 1 }}><text>按住查看反馈</text></view>;`,
      "传入 enabled:boolean，返回 pressed:boolean、start():void、end():void。start / end 已标记为后台函数；结束和取消都必须绑定 end，enabled=false 时取消反馈。",
    ),
    e(
      "纯函数",
      "日期与轮播索引",
      `const date = new Date(2026, 0, 5).getTime(); const values = calendarValues([date, null]); const week = calendarWeekNumber(date); const label = datetimeLabel(date, 'date'); const hour = datetimePad(9); const index = swiperIndex(-1, 3, true); return <text>{values.length} 个日期 / 第 {week} 周 / {label} / {hour} / 索引 {index}</text>;`,
      'calendarValues 过滤 null、undefined 和无效日期，保留顺序，不去重；calendarWeekNumber 返回 ISO 周数。datetimePad 默认补齐两位；datetimeLabel(type="time") 原样返回时间字符串，其余模式需有效时间戳。swiperIndex 将索引取整，loop=true 时取模，否则限制到 0..count-1；空列表返回 0。',
    ),
  ),
  "web-registration": {
    ...g(
      "浏览器扩展入口 @daisu-ui/ui/web 用于 H5 地图、视频、富文本媒体、图片裁剪与二维码导出。注册代码运行在浏览器宿主入口，在创建 lynx-view 之前调用；不能放入 ReactLynx 页面或原生 Bundle。原生环境继续使用宿主能力，这些函数不会为 Flutter 自动安装原生组件。",
      "registerDaisuWebComponents registerRichTextMedia registerImgCropper registerImageEditor registerQrCodeExport registerMapElement registerVideoElement",
    ),
    details: `## 浏览器入口\n\n统一注册会依次注册富文本音视频、图片裁剪、二维码导出、高德 JSAPI 2.0 地图与 HTML5 视频，也可以只调用需要的单项函数。统一注册支持可选的 map 配置（key、securityJsCode、serviceHost），registerMapElement 也接收此配置；其他单项注册无参数，所有注册函数无返回值；已有同名自定义元素时跳过注册，可重复调用。\n\n\x60\x60\x60ts\nimport { registerDaisuWebComponents } from '@daisu-ui/ui/web';\n\n// 在浏览器宿主挂载 lynx-view 前执行。\nregisterDaisuWebComponents({ map: { key: "你的 Web Key", securityJsCode: "你的安全密钥" } });\n\x60\x60\x60\n\nregisterRichTextMedia 对应 [RichText 富文本](rich-text.md) 音视频；registerImgCropper 对应 [ImgCropper 图片裁剪](img-cropper.md)，registerImageEditor 注册 [ImageEditor 图片编辑](image-editor.md) 的异步 Canvas 处理器；registerQrCodeExport 对应 [QRCode 二维码](qr-code.md) 导出。registerMapElement 对应 [MapView 地图](map.md)；registerVideoElement 对应 [Video 视频](video.md)。地图 SDK 按需从 webapi.amap.com 加载，底图与地点来自高德，需配置 Web Key 和 securityJsCode 或 serviceHost。图片跨域读取和媒体播放遵循浏览器权限与资源 CORS 设置，注册不代表目标资源一定可播放或导出。`,
  },
};
