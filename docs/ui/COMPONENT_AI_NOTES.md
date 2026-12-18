# 组件生成约束

逐组件的状态、事件、主题与平台约束。请结合公开类型与实际示例使用。

## 窗口与系统字号

字体家族由宿主先注册，再通过 environment.fontFamily/initData/GlobalProps 下发，ConfigProvider 输出 --cso-ui-font-family，嵌套配置和原生 Portal 携带该变量。日历、选择器与 Toast 默认字体栈跟随该变量，显式专用字体/图标字体不强制覆盖。空 fontFamily 恢复平台默认；UI 库不读取 Flutter 业务桥、不提取系统字体文件，也不重复注册已有字体。Android 厂商未向应用暴露的字体、iOS 安装但未被应用选择的字体不保证跟随。

页面根部使用 ConfigProvider；默认从 initData、GlobalProps 和 daisu.environment.changed 事件读取宿主环境。environment 支持 screenWidth/screenHeight、viewportWidth/viewportHeight、fontScale、fontSizes，所有尺寸是逻辑像素；fontSizes 可保留非线性系统字号。Provider 的 fontScale={1} 固定局部设计字号，省略则继承；Portal 携带来源字体变量，不能重新应用缩放。不要同时开启原生引擎字体缩放而重复放大。宿主必须单独更新原生 viewport；仅发环境事件不等于完成引擎尺寸更新，rpx 还依赖 screen metrics。默认排版使用可伸缩宽度，业务固定宽高和自定义绘图另行适配。详见 Flutter 完整接入。

## 场景字号与示例审查

按docs/design/project-visual-guidelines.md选用既有文字角色：顶层标题20/700、外置分区18/500、列表及Card内部标题16/500、连续阅读正文16/24、400（Text Body_L配合bold={false}，原角色16/Medium不变）、摘要14/20、元信息12。用户确认密集表单标签、字段值、Input/Textarea/InputNumber、单多选与普通Cell采用Body_M 14/400，常规行高20；不能为追求统一把它们都改16/500，也不新增文字角色。输入和按钮沿用组件行盒。长文用font_primary，辅助摘要用font_secondary，字段主次通过角色与留白表达。

先判断差异来自库默认或Demo局部覆盖，再修改对应来源：库默认问题修公共主题/控件，单例硬编码问题修示例。不批量替换所有字号或size参数，Text字号/字重/行高演示、条码数字、图表数字、图标和Avatar尺寸、富文本自定义排版保留明确能力用途。示例使用公开Text.typography及现有类，不借业务工程样式。静态审查与Web视觉/原生验收分别记录，不能称全库已符合官网。

## Form示例生成

使用公共Form/FormItem与受控model，以FormSchema或zodAdapter校验，不使用公开类型以外的校验参数。动态表单每行使用稳定key、索引prop，reset仅清除校验；复杂表单复用已导出的公共选择器、Checkbox/Radio、Upload和SlideVerify。参考 `docs/ui/components/form.md` 与实际独立路由 `form-dynamic`、`form-complex`、`form-errors`、`form-trigger`、`form-disabled`。复选框文字内的彩色协议需使用足够明确的局部选择器，检查真实计算颜色和浅深主题，不只核对class名。

Keyboard 使用 `value/onChange` 和 `visible/onVisibleChange` 分别控制内容与显隐；车牌受控语言通过 `carLang/onCarLangChange` 更新。它是应用内虚拟键盘，不会打开系统输入法。参数及完整示例见 `components/keyboard.md`。

PasswordInput 仅展示值，使用 `value`，没有 `onChange`；请将Keyboard的 `value/onChange` 连接同一状态，并同步 `length/maxlength`，通过 `focused` 与 `visible` 联动光标。默认遮蔽，真实密码不得输出到日志。参数及独立示例见 `components/password-input.md`。

ConfigProvider 已接入 App 根节点主题。通过 theme/themeVars 与 button/tag 配置作用域；组件显式属性优先，嵌套按字段合并。useConfigProvider 读取配置；RootPortal 自动携带显式 Token 与组件默认值。不要通过全局模块变量或DOM实现主题注入。实际参数见 `components/config-provider.md`。

PickerView、Picker、SelectPicker 已有独立完整示例和 API 文档。Picker/SelectPicker 的取消不回填；SelectPicker.onChange 为草稿变化通知，业务持久数据在 onConfirm 中更新。RootPortal 组合使用公共 SelectPicker，不再复制私有选择器。

Cascader 的 Demo 包含「多选省市区」，可异步加载并确认多个层级的路径。单选静态树使用节点标量，单选 lazyLoad 回显传完整路径数组。字段映射和异步请求生命周期见 `components/cascader.md`，全国地址数据按入口点击惰性构建。

Cascader 的多选空摘要由组件自身不挂载，选中标签使用 Tag round；下钻箭头消费 icon_tertiary，沿行的右侧内容边缘对齐，点击仍绑定整行内容。renderSheet 只组合外壳，不在消费端复制内部 Tabs/列表的收缩链或用 CSS 隐藏空摘要。组合留白、页签背景与显式箭头色使用公开的 --cso-ui-cascader-* 变量。

DatetimePickerView 和 DatetimePicker 分别有9例及14个入口。滚轮依赖公共 PickerView，默认数字文案，年月日列名为 date；过滤用 `{type,values}`。DatetimePicker 数组 value 启用区间；`onChange/onConfirm` 是成功提交通知，`onPickChange` 才是草稿变化，取消不回填。参数与真实事件语义见 `components/datetime-picker-view.md`、`components/datetime-picker.md`，使用本库公开的事件语义。

CalendarView 已有9个面板示例，支持九种日期/周/月/时间模式；范围未完成值含 null，不能只检查数组长度。maxRange 超限会截断终点并提示。长日期范围使用 switchMode，参数与可视月份策略见 `components/calendar-view.md`。

Calendar 独立16入口已完成。保留 `onChange/onConfirm` 成功提交语义，使用 `onPickChange` 订阅草稿；取消不回填。支持 showTypeSwitch、shortcuts/onShortcutsClick、innerDisplayFormat、confirmLeft/confirmRight 和 Ref，详见 `components/calendar.md`。

SlideVerify 已有8例独立详情，支持width/height、ReactNode文案和图标插槽；拖动使用视口坐标、实际高度计算终点，取消与尺寸变化重置。它不替代服务端验证，参见 `components/slide-verify.md`。

Upload 独立11例已补齐，继续使用 createHostUploadAdapter，禁止组件直接上传。beforeChoose 只能拦截宿主原子操作之前，不能模拟 beforeUpload；多选/视频/手动上传未支持。普通预览走宿主，H5 已接通图片预览；现有 Form 默认 aspectFill 保留。详见 `components/upload.md`。

Progress 支持内外百分比、三种状态、字符串/阈值颜色数组及按百分比变化计时的原生过渡。数组按组件的阶段规则动画，不能当作渐变色；0% 内置文本使用原生布局测量。详见 `components/progress.md`。

Circle 使用原生SVG，不需要Canvas或DOM。value为目标，speed控制动画；strokeWidth 的实际描边按半宽绘制，默认120/18，详见 `components/circle.md`，不要套用旧skill的100/10默认值。

Notify 使用 `useNotify()` 与 `<Notify {...notify.props} />` 配对；默认值和计时按实例隔离，没有 selector 或全局注册。受控模式必须回写 visible/onChange，连续调用由 requestKey 续期；rootPortal 依赖 RootPortalHost，safeHeight/safeAreaBottom 由宿主传入。普通通知采用浅色填充并自带类型前缀，参数与14例详情见 `components/notify.md`。

Popover 嵌入 Search 的 prefix/suffix 等存在层叠边界的插槽时，显式开启 rootPortal，并在页面根部配置 RootPortalHost，使菜单显示在后续输入框之上。菜单选择通过 onMenuClick 回填受控状态，外部点击关闭通过 PopoverRef.close() 实现；详见 `components/popover.md` 的“嵌入输入组件”示例。

Popover 的标准菜单项自 0.3.6 起支持 disabled?: boolean 与 loading?: boolean，默认 false。禁用或加载项的点击不会关闭菜单或触发 onMenuClick，也不会消耗其他项的选择机会；loading 用加载图标替换 iconClass 并保留文案，更新为 false 后恢复图标与选择。不要用组件级 disabled 代替单项禁用；contentNode 自定义内容需自行处理交互。0.3.5 及更早快照不具备该能力。

Tour 的全屏层固定于视口，高亮和说明框使用该层内的 absolute 定位；不要把内部 Part 改成嵌套 fixed，Android Lynx 4.0 上曾出现测量与动画状态正常但内容不可见。滚动先通过 scrollToTarget 完成，再测量目标；自定义内容的 Icon 名称必须来自本库图标目录。详见 `components/tour.md`。

DropMenu 弹层外壳的 event-through 会在原生继承，交互内容必须显式 event-through={false}；CSS pointer-events:auto 不能代替这项原生事件设置。组件返回菜单框和遮罩等多个节点，组合横向布局时使用外部 flex 容器分配空间，避免只把 flex 传给内部菜单框而得到0宽度。图标示例应提供真实选项或自定义内容，不能打开空白遮罩。详见 `components/drop-menu.md`。

Signature 已有独立七画板、弹窗和横屏子页。通过Ref或renderFooter操作，onConfirm成功返回PNG dataUrl，不能当作宿主tempFilePath；无Canvas/DOM依赖，仅导出PNG，不提供无效quality/fileType。默认高度为150px，笔锋为速度模拟，见 `components/signature.md`。

Grid/GridItem已实现，可用于CountDown/CountTo等控制区。默认不传column为单行，iconSize默认32；clickable门控点击和导航，url通过onNavigate显式接业务路由。完整Badge参数与ReactNode插槽可用，见 `components/grid.md`。

CountDown使用毫秒time，autoStart默认true；useCountDown本身不自动开始。Ref的pause保留剩余时间、reset按autoStart恢复；children(current)定制展示，TimeData.hours为分解值而格式HH可累计天数。参见 `components/count-down.md`。

CountTo默认主数字18px、前后缀12px，自动播放用autoStart，不是旧skill的autoplay。复用useCountDown，暂停保存剩余时间；起止值或duration更新会重置，children(value,formatted)可定制数字。十例与API见 `components/count-to.md`。

CountDown 的毫秒模式与 CountTo 复用共享背景时钟，同时运行的实例不应各自创建逐帧定时器。时钟仅合并计时回调，不保证 ReactLynx 将多个组件的原生 patch 合并；性能结论须以对应 Bundle 的真机 Trace 为准。

Img 图片：49图独立详情、14种原生模式/裁剪、加载失败插槽、等比自适应及显式宿主预览；参数和平台边界见 components/img.md。

Empty 缺省提示：新版98px图标方案、11例独立详情、大小/图片/插槽和底部操作；保留业务EmptyState，参见 components/empty.md。

NoticeBar 通知栏：12条独立详情、原生水平/垂直轮播、速度/停留、关闭/多行/插槽与Ref重置；生命周期及参数见 components/notice-bar.md。

Card卡片：business/standard共用内部标题16/500/24、连续正文16/400/24、描述14/400/20及标题描述间4；header顶部/左右16、body16，有header时body顶部8。standard保留独立卡片外边距，rectangle保持直角。旧10/12正文padding不再是现状；完整插槽与七卡片详情见components/card.md。

Skeleton 骨架屏：四预设、真实行列配置、原生扫光/闪烁、loading独占插槽及15实例详情，见 components/skeleton.md。

Steps 步骤条：横向/竖向、点状、显式状态和自定义内容；十组独立详情，见 components/steps.md。

Sticky 粘性布局：原生观察/测量、顶部偏移、容器末尾约束、动态插入与五组详情。所属 scroll-view 的 bindscroll 可调用 StickyRef.refresh()，只进入既有16ms合并测量队列，无需把每帧 scrollTop 写入整页状态；已有状态模型也可传 scrollTop。StickyRoot 使用同一 ref 契约，卸载取消待执行请求，见 components/sticky.md。

Curtain 幕帘：原生等比图片、七关闭位置、公共缩放过渡与九入口详情，见 components/curtain.md。

Watermark 水印：原生文字/SVG/图片重复、局部/全屏与错位布局、触摸穿透和公共控件详情，见 components/watermark.md。

Swiper 轮播图：复用官方主线程横向分页；受控/非受控、自动播放、卡片/多项、指示器与插槽。当前不支持垂直和视频项，见 components/swiper.md。

Swiper 卡片使用 neighborHeight（示例 168px）启用主线程进度动画；不要再叠加 customPrevClass/customNextClass 的 height 过渡。轮播尺寸须通过独立测量节点读取，避免子布局事件导致分页重置。

ImagePreview 图片预览：原生等比图片、主线程分页、双指/双击缩放与受边界约束的平移；原始倍率下拉关闭，支持zoomable/maxScale/doubleTapScale/swipeToClose。多指结束、取消及关闭必须释放手势和平台拦截；共享转场从当前图片几何返回。statusBarHeight或ConfigProvider的安全区token/环境字段统一避开状态栏，宿主已避开的视口传0。独立 hook/受控/ref。ConfigProvider.imageSaveAdapter 全局注入，ImagePreview.saveAdapter 局部覆盖；undefined 继承、null 或 saveable=false 禁用默认保存。长按仍触发 onLongPress；有适配器才显示公共 ActionSheet，用户点击保存才调用 adapter.save({url,index})，UI 防重、锁定目标、处理迟到结果并用 Toast 提示。权限与写入属于宿主；复用已有 saveImage，不在 UI 内加 Flutter 协议或原生权限 API。saved 为已完成写入，download-started 仅为已发起下载；不接受 true 假成功。onSaveResult 和 onSaveMenuChange / ref.closeSaveMenu 可接入宿主返回键。适配器应保持引用稳定，H5 DOM 下载在 Web 宿主入口实现。详见 components/image-preview.md。

ImagePreview配置：gestureConfig公开minScale/initialScale、animationMinScale/animationMaxScale、九方位initialAlignment、speed、inertialSpeed（默认0，速度外推毫秒系数）、cacheGesture、animationDuration；稳定maxScale复用顶层。slideConfig公开slideAxis/slideDirection、slideType（onlyImage/wholePage）、lockCrossAxis、scaleAnchor、minScale、closeThreshold、scaleDistance、backgroundFadeDistance和resetPageDuration。配置按直接属性→options→ref.open逐字段覆盖。cacheGesture仅本次打开，关闭/配置/视口变化清理；放大后用ref.setActive翻页。横向/both退出优先于水平分页；swipeToClose=false关闭所有方向退出。回弹图片/背景共用线性进度。onSlidingPage在后台观察start/move/end，move约32ms节流，逻辑px；willClose仅end有效，不在回弹逐帧回调，不每帧setState。不接受Flutter Widget/Route或同步几何handler空参数。公开类型ImagePreviewGestureConfig/ImagePreviewSlideConfig/ImagePreviewInitialAlignment/ImagePreviewSlideEvent，详见components/image-preview.md。

ImagePreview 的自定义内容和指示器允许交互，必须显式使用 event-through={false}，避免原生事件穿透的继承使插槽按钮失效；全屏插槽容器使用 pointer-events:none、实际内容使用 auto，保留图片区域的滑动。自定义按钮可调用 renderContent 提供的 close，不能依赖图片点击关闭间接触发。

ImagePreview.sharedTransition 可选启用缩略图展开/返回；getSource(index) 提供当前相册索引对应、同一 LynxView 中仍挂载的 NodesRef。保持源图挂载；分页后按当前索引返回，不能固定首次索引。sourceRadius 默认8px，duration 默认 {enter:360,leave:280} 毫秒，easing 复用 SharedTransitionEasingConfig。源图缺失/越界、测量失败、图片失败/超时、reducedMotion 回退淡入淡出；motion.enabled=false 立即完成。复用库内 Motion，不在业务另写预览动画。

SwiperNav 轮播指示器：公共三指示器/八位置/导航按钮；Swiper与ImagePreview复用，见 components/swiper.md 中的 SwiperNav API。

Table 表格：14组独立详情、排序/固定列/合并单元格/分页和虚拟窗口；columns配置替代wd-table-column，排序与编辑由调用方保存，见 components/table.md。

Table 原生单元格测量在主线程按 requestAnimationFrame 聚合，一帧只向背景线程提交一批变化；RAF 未调度状态必须用 null，卸载取消回调。不能把每个 layoutchange 都发送到背景线程后才合并。原生 layoutchange 总数与跨线程 SendPageEvent 数须分别评估。

Swiper 默认翻页只更新控制状态和指示器，保持原生滑块层与回调身份稳定；仅配置 customPrevClass/customNextClass 时因邻项样式变化重新计算该层。Demo 的 Table / Swiper 按接近视口逐段挂载且保留已挂载内容；Swiper 离屏暂停 autoplay，返回恢复。Calendar 的观察器缺失兜底仍须保留，不把纯展示页的延迟策略当作组件本身的加载协议。

Presence 动画终态与样式更新：entered / leaving 阶段的内联样式必须保持 enter 终态，不能每次重渲染重新写入 initial（例如 opacity:0）。内容、尺寸或主题更新不能让已打开的浮层变透明；关闭动画与卸载仍由 Presence 生命周期管理。气泡测量层必须保留内容的自然高度，不能用上一轮高度压缩换行文本后再据此测量。

BarCode 条形码：18种真实编码、原生SVG条纹与text排版、完整详情；仅导入JsBarcode纯编码模块，exportImage返回SVG data URL而非PNG临时路径，见 components/bar-code.md。

QrCode 二维码：UTF-8真实编码、四纠错级别、四码点/渐变、原生背景与Logo。默认SVG导出拒绝未内嵌的外部图片；浏览器宿主注册 daisu-ui/web 并设置 exportMode="browser" 后，exportImage 返回包含Logo与背景的完整PNG data URL，直接交给Img展示；跨域图片须允许CORS。详见 components/qr-code.md。

RichText 富文本：packages/daisu-ui 中的原生 HTML 解析、图文/链接、公共Table合并布局与ImagePreview、编辑器样例和长文目录；不执行HTML；浏览器通过 daisu-ui/web 注册播放器并设置 mediaMode="browser"，支持音视频、播放/暂停/seek；Flutter 音视频与 lazyLoad 尚未接入。见 components/rich-text.md。

RichText 的 onScrollToAnchor 适配器应把目标限制在 0 到“内容高度减去视口高度”的范围内。Android scrollTo 在超出范围时会实际滚动到边界，同时返回 code=4；不能把最后章节无法顶齐误报成锚点失效，也不能吞掉其它真实滚动错误。Demo 对成功跳转不重复写入相同状态，避免整页无效重渲染。

MapView、Video、VideoPreview 默认 mode="auto"，组件内部读取 SystemInfo.platform 和 initData.nativeElements；原生未声明扩展时显示提示或拒绝预览，不直接创建未知标签。浏览器入口仍须注册 daisu-ui/web。VideoPreview 内部复用 Video，旧 mediaMode 为兼容别名，hook 按实例隔离；真实原生播放待设备验收。ImgCropper与ImageEditor默认mode="auto"，浏览器注册web后端，App复用ConfigProvider.imageEditorAdapter。ImageEditor提供旋转/翻转/比例/历史，ImgCropper保留头像流程；App导出交给宿主，Flutter优先使用独立image-native仓库的daisu_lynx_image pub Git插件，接线与可选Dart参考见examples/flutter-image-editor。原生设备验收未完成。浏览器Blob URL须按生命周期回收。见 components/video-preview.md、components/img-cropper.md。MapView.userLocation 接收宿主提供的 GCJ-02 坐标，仅绘制独立当前位置蓝点；center 控制选址相机，手选或拖动不能覆盖 userLocation，组件自身不申请定位权限。

浏览器自定义元素通过 NodesRef.invoke 暴露的方法必须同步返回可结构化克隆的值，不能直接返回 Promise。异步操作在方法内部启动，再通过携带请求标识的自定义事件发送结果；QrCode 的浏览器导出采用此方式，组件 ref 层仍可提供 Promise API。

## 补充封装与工具

公开辅助 API 也必须关联使用文档，见 components/paged-list.md、compact-controls.md、utilities.md、web-registration.md 与 router.md。表单使用标准 Input / FormItem / InputNumber / Empty。PagedList 必须有明确高度和唯一listId。默认backend="native"；App默认refreshMode="native"，Web默认"mts"；App显式选择MTS时需验收性能，listRef使用公开PagedListRef；App显式选择MTS时必须在pluginReactLynx中设置enableNewGesture:true并重建Bundle，未启用时列表可滚动但下拉不触发；App使用NativeGesture，Web使用主线程触摸/鼠标，同为MTS驱动；feed-list仅供显式对照。布局、预加载、阈值使用公开属性；曝光优先PagedListItem。滚动方法包含scrollIntoID/autoScroll/getVisibleCells，使用完成或失败回调，不把invoke发出视为成功；ID需在当前条目范围内。平台参数包含itemSnap/scrollPropagationBehavior及iOS/Android配置；iOS传播会选择传统列表，内部定位需useRefactorList。bounceOptions提供甩动、短内容及自定义边缘；惯性不能发起刷新，取消/禁用/卸载必须结束帧循环与UI方法。MTS回调声明main thread，只做即时视觉更新；业务请求留在后台onRefresh/onLoadMore。手势取消、禁用、卸载必须释放拦截，不通过禁用enable-scroll抢占手势。受控refreshing/loading/hasMore/loadMoreError提供标准状态，refreshHeader/renderFooter可定制，footer=null隐藏底部。业务负责请求、页码、刷新替换与按id去重；原生手势和性能须真机验收。路由 Hook 在正确 Provider / 场景内使用，路由实例保持稳定；usePressState 的 start/end 是后台事件函数。浏览器注册仅在宿主入口运行，不能放进 Lynx Bundle。Hook / 工具函数使用真实调用签名，不把首参展开成组件 Props。

弹层标题与关闭：Popup 的 title 为可选左对齐标题栏；Popup、Dialog、ActionSheet、ImagePreview、VideoPreview 和 Curtain 复用 40px 圆形关闭按钮（24px图标、上/侧边距16px）；标题左边距16px，单行标题栏高72px，长标题为按钮预留空间。VideoPreview 默认右上角，显式位置参数保持可用。关闭走原有受控回调，背景采用主题变量，原生交互仍需设备验证。

Liquid Glass：普通 Button 和 Picker、DatetimePicker、SelectPicker、Calendar、Cascader 的确认/取消按钮保持普通样式。Popup、ActionSheet（含 SelectPicker/Calendar/Cascader 的标题关闭按钮）、Dialog、Curtain、ImagePreview、VideoPreview 的内置关闭按钮默认 glass；Popup、ActionSheet、Dialog、Curtain 通过 closeButtonEffect/closeButtonGlass、媒体预览通过 buttonEffect/buttonGlass 调整，closeIconColor 显式控制图标颜色。媒体关闭按钮使用白色图标和深色半透明底，不继承浅色弹窗的灰色图标。ConfigProvider.button.glass 只调整已启用材质，显式 button.effect 才改变效果；参数 blurRadius（默认16逻辑像素）、style（regular/clear）、interactive（默认 false，关闭原生玻璃触摸高亮，保留点击功能）、autoUpdate（Android 背景自动采样）、backgroundColor、borderColor、borderWidth 按字段合并，组件显式值优先，禁用/加载不启用玻璃交互。autoUpdate 省略保留原生默认；固定不透明背景可关闭，地图、图片和滚动背景保持开启；初始关闭不保证生成模糊缓存，不把采样控制与按压动画混用。共用 GlassSurface/blur-view；ButtonRoot/Parts 保持无样式。iOS26+且宿主支持时为原生材质，Android背景模糊，H5半透明降级，不把网页当成原生材质验证。


## 国际化

ConfigProvider.locale 接受 zh-CN / en-US / zh-TW、内置 zhCN / enUS / zhTW 对象或 {name?, messages?} 局部覆盖；默认简体中文。组件内用 useLocale().t 读取默认文案，无全局可变语言实例，无 Intl 依赖。调用方显式文案（包括空字符串）、业务选项和 formatter 优先，不自动翻译业务内容。嵌套主题配置保留上层语言，Portal 转发来源 Context；语言切换不得重置输入、日期草稿、通知或媒体播放。新默认文案必须补齐三份 resources 与测试。


## 交互状态与 ReactLynx Use

@lynx-js/react-use 0.2.2 为直接依赖。库内 useDragEvents 通过 useTouchEmulation 统一拖动开始、移动、释放/取消，按手势期间启用全局鼠标监听，原生 touch 使用原目标，不为每个实例常驻全局 touchmove；保留 bind/catch 语义与兼容鼠标去重。Slider、Signature、Fab、SlideVerify、SwipeAction、FloatingPanel、IndexBar 复用此内部 Hook，不在 Demo 重复绑定全局移动事件。
useFrameTask 合并后台渲染工作并在卸载时取消，Slider 释放时提交精确末值；禁用时不消费滑动，读屏每个手柄可按步长增减。Signature 保留全部采样点，使用最多256点的独立SVG层，封闭层不重复序列化。Button、Cell、Grid、LayerCloseButton 和 Icon Demo 使用已有 usePressState，回调稳定，只有按下期间启用必要的释放监听。InputNumber 长按只为当前方向启用鼠标释放监听。Dialog校验函数引用变化不得清空草稿；输入编辑立即使旧异步确认失效，需要重新确认。业务值、日期草稿、滚动锚点与异步确认状态仍由组件负责，不能改为全局状态。

原生日历/Sticky/Slider/Popup回归：CalendarView Demo 不得无限依赖可视回调，缺失时延迟逐个补齐九个示例；保留首屏单面板及每64ms一项的队列。Sticky 仅使用1px观察节点，单个测量请求与16ms合并，内容/容器独立探针，非relative时显式锁定已测量宽高、relative时恢复auto和亚像素容差，避免Android绝对定位auto高度在40px/1px之间触发fixed/absolute反馈循环；内容层保持固有高度测量以支持真实动态resize。禁止用百万像素观察区域或后代布局通知触发容器重测。Slider 使用视口触摸坐标，手柄显式索引与抓取偏移，禁止以局部x/y与视口矩形比较。Popup共享Host内按打开顺序提升层级，zIndex为最低值；嵌套遮罩必须高于父面板且低于子面板，离场完成再释放层级，保留主题和语言Context。

Swiper 卡片动画：邻卡高度必须通过独立裁剪窗口表现；保持原生 SwiperItem、ui-swiper-item 与图片自身高度固定，不对整张图片使用 scaleY。首帧内联样式和主线程更新使用同一 swiperCardFrame 曲线，视口圆角保留，文字标题位于裁剪窗口内且不随图片居中偏移。窗口的主线程 ref 按物理 realIndex 注册及清理，覆盖首尾循环复制项；不要通过重建图片或背景线程逐帧 setState 恢复动画。

Form 对齐与校验展示：FormItem标题与描述使用Cell内容左边缘，上下布局的标题区域占满整行，titleWidth只约束左右布局，输入与展示内容沿用同一左边缘；before星号绝对定位在Cell已有左侧内边距中，不额外缩进文字，且复用Cell字号/行高。可选、必填、hideAsterisk、asteriskPosition=end均保持标题文字起点。errorType可传readonly('message'|'toast')[]，组合模式展示全部字段message，但仅本次校验第一条错误toast；一个Form只保留一个toast实例，替换、不排队。校验通过/reset/切换到无toast模式立即移除错误toast，避免与成功提示重叠；异步过期结果仍不得更新提示。Demo form-errors新增message+toast选项。

QR Demo 与 Table / Swiper 一样按可见区域挂载，保留已挂载实例。原生 exportMode=svg 返回 SVG data URL，预览应解码到 svg.content，不传给位图 Img；浏览器 exportMode=browser 的 PNG 返回值仍由 Img 预览。原生 SVG 预览不意味着 PNG 合成或相册保存已经接通。

Tabs 的 mapNum 可小于 slidableNum；显示导航地图时标题栏必须按内容宽度滚动，避免扣除地图按钮宽度后把文本压到不可见。swipeable 内容区需 catchtouchstart 阻止启动祖先路由返回；非 swipeable 不应拦截该触摸，普通页面返回仍保留。

Sidebar 页面切换示例只挂载当前分类的原生 List，使用300ms淡入；不要把多份原生虚拟列表放在百分比 translateY 堆栈中，真机会在后续分类出现空白。锚点模式继续使用单份 List 双向联动。需要跨分类保存列表位置的业务应单独管理位置。

MapPicker 复用 MapView 与 FloatingPanel；通过 requestLocation 注入真实 GCJ-02 定位和取消函数，组件包不得引用 Demo/Flutter 业务桥。hideSearch 只隐藏搜索入口，附近地点与拖动选址继续可用。maxSearchRadius（100–10000 米）同时限制关键词和附近查询；MapView 直接查询也执行此上限。定位成功后以真实坐标创建定位地点，在附近列表置顶并默认选中，不用最近 POI 冒充当前位置，不承诺识别所在楼栋。geocoding 传 buildingName、带坐标/距离/分类/父级的 pois、带边界距离/面积的 areas，原生与 H5 由同一纯函数匹配：建筑级 AOI distance 明确为 0 → 非园区的明确 buildingName → 唯一明确且边界距离落在已知定位误差范围内的建筑区域 → 距离明显更近且符合精度范围的楼栋 → 园区级回退；AOI 中心点近不代表包含，A/B 座距离差小于定位精度阈值时不强选，AOI ID 不冒充 POI ID。已有楼栋匹配仅在同楼栋、边界超差不超过 5 米、位移不超过精度约束且无冲突证据时保留，新的明确建筑证据优先，不更改真实坐标和精度。name 必须是逆地理的地点名称，不得传定位描述；标题优先 name，再 address，最后坐标，不固定显示“当前位置”。poiId 必须是对应 POI ID，不能传 AOI ID；无 ID 时仅同名同址且 10 米内合并，同名不同楼栋不删。回显项不按 source 限制去重；即使业务/逆地理/搜索 ID 不同，名称、完整地址一致且 10 米内也合并，保留回显坐标；不影响关键词结果。搜索结果不插入当前位置；拖动结束后立即显示居中 loading，覆盖查询防抖等待，不先展示未解析的经纬度地址行；取消旧定位地点置顶；逆地理与附近查询并行，逆地理以中心坐标解析名称、完整地址、省市区，附近查询只提供可选列表。中心点命名优先建筑包含证据和明确建筑名，POI 名称候选限于 25 米以内，不借用远处地点名称；名称无法确认时保留道路或区域地址。确认坐标仍为拖动中心，匹配 POI 的原始坐标单独放在 poiCoordinate；点击列表地点才采用该 POI 坐标。不重新启动设备定位。手动选择 POI 不重排结果，重新定位则重选真实坐标并刷新附近列表。状态提示统一居中。

MapPicker.value/defaultValue 是 MapPlace 或 null：受控值只通过 onChange 提出有效候选，父组件决定是否接收；外部回填需取消旧定位/查询，已有值不得被附近 POI 自动覆盖。定位元数据 accuracy 为米、timestamp 为 Unix 毫秒、address 为真实坐标地址；缺失元数据须提示未知，不补造精度与时间。默认 100 米精度上限、60 秒最大年龄、最多 1 次质量重试；locationTimeout 默认 20 秒覆盖坐标回包与重试，地址解析由 queryTimeout 单独限时。若宿主需等待系统授权，可设 locationTimeout=0，由宿主处理定位超时；取消后忽略迟到回包。定位失败不清空已有选址，地址解析失败不丢弃有效坐标。

MapPicker 补充：定位失败后关键词搜索不依赖 located，可通过 searchCenter 指定搜索中心；不伪造 userLocation。queryTimeout 统一配置查询与地址超时（各自截止），迟到/重复回包作废，失败可分别重试。pageSize 1–30（默认20），分页仅追加去重并保留选中项。业务结果附 source/coordinateSystem/poiId/poiCoordinate/addressComponents/matchBasis；手选中心与 POI 原始坐标不得混用。宿主 location.cancel 按 requestId 取消，最后调用方退出才停止共享 SDK；iOS 的 desiredAccuracy 由宿主按业务场景配置；真实 accuracy 和时间仍参与校验，不将请求精度冒充实际精度。location.current 的 coordinateOnly:true 允许坐标先返回，MapPicker 立即更新相机与蓝点，再并行请求地址和附近列表。地址补齐只更新定位项，不重查附近列表或移动相机；手选、拖动、重定位或隐藏后旧回包无效。


## KeyboardProvider / KeyboardScrollView（0.3.3）
通用键盘避让见 components/keyboard-avoidance.md。表单用 mode="content"；固定筛选弹层用 mode="overlay" flexible={false}，按钮放在视口外并允许键盘覆盖。不要同时上移筛选 Popup，不为每个输入手动配置键盘属性。useKeyboard 的 reset 只重置布局状态，宿主键盘隐藏时调用；不关闭系统键盘。根部 KeyboardProvider 共享状态，原生 portal 继承 ConfigProvider 中的作用域。UI 不依赖业务或 Flutter 协议。

Radio / RadioGroup 与 Checkbox / CheckboxGroup 自 0.3.6 起默认选中、半选颜色消费 --cso-ui-primary，跟随 ConfigProvider 的浅深主题及 themeVars.primary；显式 checkedColor 与单项覆盖仍有效。自定义 renderIcon 的颜色由使用方决定。不要用固定蓝色模拟默认选中态。

MapLocation 用于只读查看已有 GCJ-02 位置，value 为 MapPlace 或 null；地图手势仅改变视野，固定标记不可拖动且不受 select / markerdragend 事件修改。只允许消费方更新 value 来替换地点。active=false 释放地图；组件不调用定位、搜索、附近查询和逆地理，不提供选点或确认接口。需选择位置时使用 MapPicker。

MapLocation 首次进入及隐藏后重新打开默认 2D。showDimensionControl 默认 true；右侧圆形玻璃按钮在 2D 时显示 3D（目标模式），点击后显示 2D；false 隐藏切换入口。仅改变视野，不修改位置。MapLocation 底图铺满容器，返回按钮浮于地图左上角；右侧“回到定位点”只恢复原 value 的相机中心并保留缩放，不申请设备定位或修改固定标记。地址卡覆盖底图，控件位置随地址卡实际高度调整并保留安全区。

默认主色一致性：普通按钮、选择器勾选、日历选中态/区间底色、Loading、Circle、Tag.primary、Steps、Loadmore 重试及 Notify.primary 使用 ConfigProvider 的 primary/primary-soft/on-primary 等语义变量。Demo 不额外覆盖为固定蓝色；SVG 颜色通过主题解析为实际颜色，不能把 CSS var 字符串直接嵌入 SVG 文档。显式 color、checkedColor、activeColor、loadingColor 等覆盖仍优先。自定义颜色示例、info/lightblue 等明确语义与地图当前位置蓝点保持各自定义。

ImagePreview 原生手势接入必须在消费工程的 pluginLynxConfig 中设置 enableMultiTouch: true（原生默认关闭，Lynx 4.0 支持），仅更新组件包不会改变 Bundle 编译配置。原生 touchend 的 touches 可能包含已抬起指针，按 changedTouches.identifier 排除；使用 pageX/pageY 避免宿主顶栏导致焦点偏移。关闭按钮与页码先从显式 statusBarHeight、Provider 的 --cso-ui-safe-area-top 逻辑 px 值、environment.statusBarHeight 解析出数值再加 16px，不将含未定义 CSS 变量的 calc 回退直接写入原生内联 top。


Loading 布局：默认 align-self:auto，遵循父容器 align-items；不强制 flex-start。整页加载应由占满可用内容区的容器设置 align-items:center 与 justify-content:center。stretch 父容器可能令 Loading 外层占满交叉轴，需要独立对齐时显式 style.alignSelf。不要把保持标签、Badge、开关等内容尺寸的 flex-start 一概移除。

PagedList缺省状态：成功空数组传empty；首次请求失败且无记录传error，已有记录请求失败使用loadMoreError保留列表，不另加顶部错误提示。默认空态和错误态复用Empty；emptyProps/errorProps配置默认视觉，emptyContent/errorContent替换内容，错误插槽可接收retry。loading/refreshing期间不闪现缺省页；插槽不包list-item。

PagedList下拉刷新回调推荐返回Promise；失败必须reject，不能catch后吞掉错误或void掉Promise。默认失败反馈在刷新头停留1200ms后回弹，成功默认立即收起；显式refreshCompleteDelay可覆盖。受控refreshError保留兼容；首次请求仍不触发刷新动画。

PagedList默认底部文案：加载中/没有更多数据。业务无自定义需求时不重复传loadingText/finishedText；接口错误直接传loadMoreError字符串，组件负责错误显示及重试入口。
