import { g, e } from "./shared.mjs";
export default {
  icon: g(
    "图标用于表示操作、状态和导航。支持 351 个内置 SVG 图标名称、图片地址、自定义颜色与尺寸。内置图形来自 Tabler Icons 3.53.0 和 TDesign Icons 0.4.8 的智能分类，均采用 MIT 许可。",
    "Icon",
    e(
      "组件类型",
      "内置图标",
      'return <><Icon name="home" /><Icon name="search-line" /><Icon name="settings" /></>;',
      "通过 name 选择内置图标。",
    ),
    e(
      "组件类型",
      "智能图标",
      'return <><Icon name="ai-article" /><Icon name="ai-article-filled" /><Icon name="tdesign-robot" /></>;',
      "智能分类包括官方的 25 个描边款和 21 个填充款。填充款使用官方 -filled 名称，TDesign 的 robot 描边款通过 tdesign-robot 引用。",
    ),
    e(
      "组件样式",
      "颜色与尺寸",
      'return <Icon name="heart-fill" size={32} color="#f14646" />;',
      "size 的单位为 px，color 控制 SVG 图标颜色。",
    ),
    e(
      "交互用法",
      "点击图标",
      'return <Icon name="download" accessibilityLabel="下载文件" onTap={() => { \'background only\'; console.log("下载"); }} />;',
      "可操作的图标应设置 accessibilityLabel 说明用途。",
    ),
  ),
  text: g(
    "文本用于展示普通文字、语义状态、格式化金额和脱敏信息，支持多行截断与前后内容。",
    "Text",
    e(
      "文字角色",
      "统一排版层级",
      'return <><Text text="页面标题" typography="Title_S" color="var(--cso-ui-font-primary)" /><Text text="分组标题" typography="Subtitle_L" /><Text text="正文内容" typography="Body_L" /><Text text="辅助正文" typography="Body_M" /><Text text="极小说明" typography="Caption_S" /></>;',
      "typography 支持 Display_L/M/S、Title_L/M/S、Subtitle_L/M/S、Body_L/M/S、Caption_L/M/S（分别传完整角色名）。字号/字重来自统一主题，显式 size、bold、lineHeight 优先；角色不改变 type/color。角色使用自然行高，不伪造官网固定行高表。Caption_S=8px/Medium 是项目确认的手机扩展，官网手机表未定义；其余角色沿用官网手机值。跟随系统字号，使用宿主字体，不强制加载 HarmonyOS Sans。",
    ),
    e(
      "组件类型",
      "普通文本与语义颜色",
      'return <><Text text="这是一段正文" /><Text text="操作成功" type="success" /><Text text="请检查输入" type="error" /></>;',
    ),
    e(
      "内容形态",
      "格式化与脱敏",
      'return <><Text text="18888888888" mode="phone" format /><Text text="12345.67" mode="price" prefix="￥" /></>;',
      "phone 配合 format 展示脱敏号码，price 按金额格式展示。",
    ),
    e(
      "内容形态",
      "选取与复制",
      'return <Text text="订单编号 SO20261215001" selectable />;',
      "`selectable` 默认关闭。Android 和 iOS 可长按选取并通过默认菜单复制，Web 由浏览器处理选取。Lynx 的 RTL 文本暂不支持该交互。",
    ),
    e(
      "组件样式",
      "字号与行数",
      'return <Text text="长文本会根据设置的行数截断展示。" size={16} lineHeight={24} lines={2} bold />;',
    ),
  ),
  layout: g(
    "栅格布局将一行划分为 24 份，通过 Row 与 Col 组合控制宽度、间隔、偏移和对齐。",
    "Row Col",
    e(
      "布局能力",
      "基础分栏",
      "return <Row><Col span={8}><text>左侧</text></Col><Col span={16}><text>右侧</text></Col></Row>;",
      "Col 的 span 表示占用的栅格份数。",
    ),
    e(
      "布局能力",
      "间隔与偏移",
      "return <Row gutter={20}><Col span={8}><text>内容一</text></Col><Col span={8} offset={4}><text>内容二</text></Col></Row>;",
      "gutter 设置列间隔，offset 设置左侧偏移。",
    ),
    e(
      "布局能力",
      "水平与垂直对齐",
      'return <Row justify="space-between" align="middle"><Col span={6}><text>左侧</text></Col><Col span={6}><text>右侧</text></Col></Row>;',
    ),
  ),
  card: g(
    "卡片用于聚合标题、正文与底部操作。内部标题16/500/24、长正文16/400/24、短摘要14/20、元信息12；header顶部/左右16、body16（有header时body顶部8），标题描述间4；外置分区标题18属于页面组合，不把每张卡片标题都升级为分区。标准卡片适合独立内容块，矩形卡片适合连续列表。",
    "Card",
    e(
      "组件类型",
      "标准卡片",
      'return <Card variant="standard" title="生活记录"><text>今天也是值得记录的一天。</text></Card>;',
      '设置 variant="standard" 使用标准卡片样式。',
    ),
    e(
      "组件类型",
      "矩形卡片",
      'return <Card type="rectangle" title="项目动态"><text>项目已更新。</text></Card>;',
    ),
    e(
      "交互反馈",
      "整卡按压动效",
      'return <Card pressable variant="standard" title="生活记录" footer={<Button label="点赞" size="small" />}><text>按住卡片任意位置查看反馈。</text></Card>;',
      "pressable 为整张卡片启用与 Button 相同的主线程按压动效，包含标题、正文、底部和留白；底部按钮保留自己的点击操作。默认关闭，演示页全部卡片已开启。按下缩放至 0.96，松开弹簧回弹；移动和取消时恢复。遵循 ConfigProvider.motion：reducedMotion 使用短暂透明度反馈，enabled=false 关闭动效。按压会控制根节点的 transform / opacity，业务变换应放在外层容器。",
    ),
    e(
      "内容形态",
      "自定义标题与操作",
      'return <Card variant="standard" title={<text>订单详情</text>} footer={<Button label="查看" size="small" />}><text>订单编号：20260001</text></Card>;',
      "title、children 和 footer 接收 React 节点。",
    ),
  ),
  cell: g(
    "单元格用于展示一项信息或提供操作入口。普通尺寸采用密集字段14/400，阅读型large尺寸保留公开能力；列表内容标题仍16/500。配合CellGroup组织设置列表、详情和表单布局，不按单页另设字号。",
    "Cell CellGroup",
    e(
      "组件类型",
      "基础单元格",
      'return <CellGroup border><Cell title="单元格" value="内容" /><Cell title="带描述" description="补充说明" value="内容" /></CellGroup>;',
    ),
    e(
      "交互用法",
      "链接入口",
      'return <Cell title="个人资料" arrow clickable onTap={() => { \'background only\'; console.log("打开资料"); }} />;',
    ),
    e(
      "内容形态",
      "组合输入框",
      'return <Cell title="姓名" titleWidth="98px" required center><Input compact placeholder="请输入姓名" /></Cell>;',
      "使用 children 放置自定义控件，center 让标题与内容垂直居中。",
    ),
  ),
  divider: g(
    "分割线用于分隔内容区域，支持水平、垂直、虚线以及带文字或图标的分隔形式。",
    "Divider",
    e(
      "组件类型",
      "基础分割线",
      "return <><Divider /><Divider dashed /><Divider>内容分隔</Divider></>;",
    ),
    e(
      "组件样式",
      "颜色与位置",
      'return <Divider color="#1c64fd" contentPosition="left">左侧标题</Divider>;',
    ),
    e(
      "布局能力",
      "垂直分割线",
      'return <view style={{ display: "flex", flexDirection: "row", alignItems: "center" }}><text>编辑</text><Divider vertical /><text>删除</text></view>;',
    ),
  ),
  fab: g(
    "悬浮按钮用于放置页面的主要操作。支持展开操作项、自定义触发器、位置和拖动。用 `effect=\"glass\"` 与 `glass` 设置内置悬浮按钮。自定义 `trigger` 可直接使用带玻璃效果的 `Button`。",
    "Fab",
    e(
      "组件类型",
      "基础用法",
      "return <Fab onTap={() => { 'background only'; console.log(\"新建\"); }} />;",
    ),
    e(
      "交互用法",
      "展开操作",
      'return <Fab expandable><Button label="拍照" size="small" /><Button label="相册" size="small" /></Fab>;',
      "子内容用于展示展开后的操作项。",
    ),
    e(
      "组件状态",
      "禁用与拖动",
      "return <><Fab disabled /><Fab draggable /></>;",
    ),
  ),
  transition: g(
    "动画组件通过 show 控制内容的进入与离开，支持淡入、缩放、滑动和自定义过渡类名。",
    "Transition",
    e(
      "组件类型",
      "淡入淡出",
      'const [show, setShow] = useState(true); return <><Button label="切换" onTap={() => { \'background only\'; setShow(!show); }} /><Transition show={show} name="fade"><text>动画内容</text></Transition></>;',
    ),
    e(
      "组件变体",
      "组合动画",
      'return <Transition show name={["fade", "zoom-in"]} duration={300}><text>淡入并缩放</text></Transition>;',
    ),
    e(
      "生命周期",
      "动画结束回调",
      'return <Transition show name="slide-up" onAfterEnter={() => { \'background only\'; console.log("进入完成"); }}><text>内容</text></Transition>;',
    ),
  ),
  resize: g(
    "尺寸监听器在子内容布局变化时报告矩形信息，适合自适应布局和组件尺寸计算。",
    "Resize",
    e(
      "组件类型",
      "监听布局变化",
      'const [width, setWidth] = useState(0); return <><Resize onResize={rect => { \'background only\'; setWidth(rect.width); }}><view style={{ width: "100%", height: "80px" }} /></Resize><text>{width}px</text></>;',
    ),
    e(
      "内容形态",
      "包裹动态内容",
      'const [expanded, setExpanded] = useState(false); return <><Button label="展开" onTap={() => { \'background only\'; setExpanded(!expanded); }} /><Resize onResize={rect => { \'background only\'; console.log(rect); }}><text>{expanded ? "展开后显示更多内容" : "摘要"}</text></Resize></>;',
    ),
  ),
  "config-provider": g(
    "全局配置用于统一组件的主题、语言、系统字号、颜色变量和默认属性，也可以在局部嵌套覆盖。imageSaveAdapter 可一次注入图片保存宿主能力，ImagePreview 自动继承；嵌套 Provider 的 undefined 继承、null 禁用。详见 ImagePreview 保存适配器示例。",
    "ConfigProvider useLocale useUiEnvironment createHapticAdapter useHapticFeedback",
    e(
      "动画时长",
      "统一配置组件的出入场时长",
      'const [open, setOpen] = useState(false); return <ConfigProvider motion={{ durations: { datetimePicker: 300, popover: 200, actionSheet: 240 } }}><Button label="打开日期选择器" onTap={() => { \'background only\'; setOpen(true); }} /><DatetimePicker visible={open} onVisibleChange={setOpen} /></ConfigProvider>;',
      "motion.durations 按组件接受毫秒数，0 可停止该组件的出入场动画。嵌套 Provider 逐项继承，单个组件的 duration 优先。Toast 和 Notify 用 animationDuration 配置动画，duration 仍表示展示时间。可配置项为 transition、popup、overlay、datetimePicker、calendar、actionSheet、dialog、popover、tooltip、keyboard、imagePreview、videoPreview、toast、notify 和 collapse。日期选择器默认 300ms。图像共享转场和拖动回弹继续使用 ImagePreview 的共享转场与手势配置。",
    ),
    e(
      "宿主适配",
      "可选触感反馈",
      'function FeedbackButton() { const feedback = useHapticFeedback(); return <Button label="触感反馈" onTap={() => { \'background only\'; void feedback("light"); }} />; } return <ConfigProvider hapticAdapter={null} hapticFeedback={{ enabled: true, minInterval: 80 }}><FeedbackButton /></ConfigProvider>;',
      "hapticAdapter 接收 HapticAdapter；通过 createHapticAdapter((method, args) => host.call(method, args)) 接入现有请求回复桥。桥方法为 device.haptic，参数 { type: selection | light | medium | heavy }，结果 { status: triggered | disabled | throttled | unsupported | failed }。示例 null 显式禁用，不会震动；实际测试见本页独立 Demo。hapticFeedback.enabled 默认 true，minInterval 默认80ms；未注入适配器时安全跳过，undefined 继承、null 禁用，RootPortal 保留配置。祖先 enabled=false 时子作用域和hook不能重新开启；hook可单独关闭，宿主全局开关拥有最终决定权。仅在用户事件中调用 useHapticFeedback 返回的函数，不等待反馈再更新界面，不在渲染、useEffect或MTS中直接调用；MTS须经runOnBackground转发。共用适配器的调用会节流，不补震。Switch、Slider、Picker/PickerView、DatetimePicker/DatetimePickerView开放enableHapticFeedback（默认true）和hapticFeedbackType（默认selection），只在用户使有效值变化时触发；组件关闭仍受全局与宿主控制。其他组件触感开关和默认值见各自触感反馈章节：高优先级选择与刷新组件默认开启，导航/面板/菜单等默认关闭。普通Button等未接入控件不自动震动，业务特殊节点可显式调用hook。triggered只表示平台接收请求，不证明硬件实际震动。H5主线程从 @daisu-ui/ui/web 导入 createBrowserHapticAdapter，通过应用消息桥转发后台线程请求，不能在Web Worker中直接访问window或依赖navigator.vibrate；iOS Safari等不支持环境返回unsupported。",
    ),
    e("警示色迁移", "一级与二级警示", 'return <><Button tone="warning" label="一级警示" /><Button tone="alert" label="二级警示" /></>;', "用户确认全局状态色采用 Wot 项目配色：success/confirm #12B886/#59CDAA，alert 对应 Wot warning 橙 #F57F00/#FFA94D，warning/danger 对应 Wot danger 红 #F14646/#FB7C7C（以上均为浅色/深色）；品牌橙保留，文字和背景继续采用已确认华为角色。状态色由 project-colors.tokens.json 集中生成，非 Button 私有基础色，也不是华为原表值。themeVars 支持 brand/alert/onAlert；共享语义浅底混入 12% 基色。实心彩色按钮使用语义基色和 font_on_primary 白字。彩色描边、柔和及文字按钮的字色和边框沿用语义基色。成功和警示按钮的按压色及柔和底来自 Wot 示例。info 映射强调色并跟随品牌，danger 兼容 warning。以上派生规则是项目适配，不是官网原表值；显式 themeVars 优先，嵌套 Provider 与 RootPortal 一致继承。"),
    e(
      "主题模式",
      "明暗切换",
      'const [dark, setDark] = useState(false); return <ConfigProvider theme={dark ? "dark" : "light"}><Button label="切换主题" onTap={() => { \'background only\'; setDark(!dark); }} /></ConfigProvider>;',
    ),
    e(
      "组件样式",
      "颜色与组件默认值",
      'return <ConfigProvider themeVars={{ primary: "#7c3aed", buttonRadius: 8 }} button={{ round: true, size: "large", effect: "glass", glass: { blurRadius: 12, style: "regular", borderWidth: 0.5 } }}><Button label="主题按钮" /></ConfigProvider>;',
    ),
    e(
      "组件样式",
      "局部排版与浮层",
      'return <ConfigProvider themeVars={{ "--cso-ui-button-font-weight": "500", "--cso-ui-navbar-title-font-size": "20px", "--cso-ui-navbar-title-line-height": "28px", "--cso-ui-popup-title-font-weight": "500", "--cso-ui-dialog-radius": "32px", "--cso-ui-popover-radius": "20px", "--cso-ui-textfield-font-size": "16px", "--cso-ui-textfield-line-height": "24px" }}><Button label="局部主题按钮" /></ConfigProvider>;',
      "组件主题参数均为可选，未设置时使用当前统一主题。行高、控件高度等保留的实现值不作为官网参数。通过 themeVars 下发的 --cso-ui-* 参数会由 RootPortal 继承；只写祖先选择器不会带入根弹层。字号、行高传设计基准 px 时由 Provider 跟随系统字号；也可引用 --cso-ui-font-N / --cso-ui-length-N，避免重复缩放。公开参数：\n\n| 参数 | 默认值 | 作用 |\n| --- | --- | --- |\n| --cso-ui-button-font-weight | Body_L（500） | 按钮文字字重 |\n| --cso-ui-navbar-title-font-size / line-height / font-weight | Title_S（20px / 700），行高 normal | 导航标题；每个后缀均需完整前缀 |\n| --cso-ui-popup-title-font-size / line-height / font-weight | 20px / normal / 700 | Popup 标题；字重同时作用于 Dialog 标题 |\n| --cso-ui-popup-center-radius | 32px | 居中圆角 Popup |\n| --cso-ui-dialog-width / max-width / radius | calc(100vw - 32px) / 400px / 32px | Dialog 宽度、上限与圆角 |\n| --cso-ui-dialog-message-font-size / line-height / color / align | 16px / 24px / font-secondary / center | Dialog 消息排版 |\n| --cso-ui-popover-radius / font-size / line-height | 20px / 16px / 22px | Popover 菜单 |\n| --cso-ui-textfield-font-size / line-height | 14px / 20px（Body_M 400） | 原生输入、文本镜像与 Search 占位 |\n| --cso-ui-choice-font-size / line-height | 14px / 20px（Body_M 400） | 单选与多选文字 |\n| --cso-ui-form-font-size / line-height | 14px / 20px（Body_M 400） | FormItem 值和占位 |\n\n表中斜杠后的名称沿用同一完整前缀，例如 --cso-ui-dialog-radius。自定义正文颜色不能替代禁用、错误和业务状态语义。",
    ),
    e(
      "国际化",
      "语言配置",
      'return <ConfigProvider locale="en-US"><Search /><Loadmore state="finished" /></ConfigProvider>;',
      "locale 支持 zh-CN、en-US、zh-TW 或语言包对象，默认简体中文。useLocale() 返回当前语言与类型安全的 t(key, params)；Provider 动态切换会更新默认文案，显式传入的业务内容优先。",
    ),
    e(
      "设备适配",
      "系统字号与窗口变化",
      'return <ConfigProvider environment={{ viewportWidth: 800, viewportHeight: 600, fontScale: 1.5 }}><Button label="跟随系统字号" /><ConfigProvider fontScale={1}><Button label="局部固定字号" /></ConfigProvider></ConfigProvider>;',
      "省略 environment 时从宿主 initData、GlobalProps 与 daisu.environment.changed 事件读取。fontScale 未设置时自动继承，设为 1 固定设计字号。字体、行高和主要文本控件高度同步调整；Portal 保留来源配置。宿主仍需更新原生 viewport；Flutter 模板自动同步真实容器尺寸和 TextScaler 非线性字号。详见 Flutter 完整接入。",
    ),
  ),
  "root-portal": g(
    "根节点传送门将弹层内容挂载到页面根部，帮助浮层脱离局部裁剪和变换容器。",
    "RootPortal RootPortalHost",
    e(
      "基础用法",
      "配置挂载宿主",
      'return <RootPortalHost><text>页面内容</text><RootPortal><view style={{ position: "fixed", top: "80px", right: "16px" }}><text>根节点浮层</text></view></RootPortal></RootPortalHost>;',
      "RootPortalHost 放在应用根部，RootPortal 负责挂载浮层内容。",
    ),
    e(
      "组合用法",
      "与主题配合",
      'return <ConfigProvider theme="dark"><RootPortalHost><Button label="页面操作" /></RootPortalHost></ConfigProvider>;',
    ),
  ),
};
