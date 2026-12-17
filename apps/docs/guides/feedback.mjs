import { g, e } from "./shared.mjs";
export default {
  "notice-bar": g(
    "通知栏用于展示公告与提示信息，支持滚动、图标、关闭和点击反馈。",
    "NoticeBar",
    e(
      "组件类型",
      "基础通知",
      'return <NoticeBar text="温馨提示：请及时完善个人信息。" />;',
    ),
    e(
      "组件样式",
      "自定义内容颜色",
      'return <NoticeBar text="系统将在今晚进行维护" color="#f57f00" />;',
    ),
  ),
  "swipe-action": g(
    "滑动操作通过左右滑动展示快捷操作，适合列表中的删除、收藏等操作入口。",
    "SwipeAction",
    e(
      "基础用法",
      "右侧操作",
      'return <SwipeAction right={<Button label="删除" tone="danger" />}><Cell title="向左滑动" value="展示操作" /></SwipeAction>;',
    ),
    e(
      "组件状态",
      "禁用滑动",
      'return <SwipeAction disabled right={<Button label="删除" />}><Cell title="禁用滑动" /></SwipeAction>;',
    ),
  ),
  "floating-panel": g(
    "浮动面板在页面底部提供可拖动的内容区域，支持多档高度和内容拖拽。",
    "FloatingPanel",
    e(
      "基础用法",
      "多档高度",
      "return <FloatingPanel anchors={[100, 300, 500]} defaultHeight={100}><text>向上拖动查看更多内容</text></FloatingPanel>;",
    ),
    e(
      "交互用法",
      "监听高度变化",
      "return <FloatingPanel anchors={[120, 360]} onHeightChange={event => { 'background only'; console.log(event.height); }}><text>面板内容</text></FloatingPanel>;",
    ),
  ),
  popover: g(
    "气泡用于在触发元素附近展示辅助内容或菜单，支持按钮锚定、边缘避让、方向、箭头和自定义内容；标准菜单项支持禁用与加载状态。标准菜单宽224px、圆角20px、正文16px，窄屏不超出左右各16px的边界，长文本换行。用 `effect=\"glass\"` 设置气泡背板，并可用 `glass` 覆盖模糊和色调。",
    "Popover",
    e(
      "组件类型",
      "文字气泡",
      'return <Popover content="这里是提示内容"><Button label="显示气泡" /></Popover>;',
    ),
    e(
      "组件样式",
      "Liquid Glass",
      'return <Popover effect="glass" mode="menu" content={[{ content: "标记已读" }]}><Button label="打开菜单" /></Popover>;',
      "iOS 26 及更新版本在宿主支持时使用 Liquid Glass。Android 使用背景模糊，Web 使用半透明底。",
    ),
    e(
      "组件状态",
      "菜单项禁用与加载",
      'const [loading, setLoading] = useState(true); return <><Popover mode="menu" content={[{ content: "编辑", iconClass: "edit" }, { content: "删除", iconClass: "delete", disabled: true }, { content: "保存", iconClass: "check", loading }]} onMenuClick={({ item, index }) => { \'background only\'; console.log(item, index); }}><Button label="状态菜单" /></Popover><Button label="结束加载" onTap={() => { \'background only\'; setLoading(false); }} /></>;',
      "0.3.6 新增。`PopoverMenuItem.disabled` 与 `loading` 均为可选布尔值，默认 false。禁用项降低透明度；加载项用加载图标替换原图标并保留文案。两种状态均不触发 `onMenuClick`、不请求关闭菜单，也不锁住其他项；受控更新为 false 后可重新选择。正常选择仍按原始索引返回原始对象，先请求关闭再回调，并拦截重复点击。组件级 `Popover.disabled` 控制整个气泡；自定义 `contentNode` 的交互由使用方负责。",
    ),
    e(
      "组件样式",
      "指定方向",
      'return <Popover content="显示在上方" placement="top"><Button label="上方气泡" /></Popover>;',
    ),
    e(
      "内容形态",
      "自定义内容",
      'return <Popover contentNode={<text>自定义气泡内容</text>}><Button label="查看内容" /></Popover>;',
    ),
    e(
      "组合用法",
      "嵌入输入组件",
      'return <RootPortalHost><Search prefix={<Popover rootPortal mode="menu" content={[{ content: "全部" }, { content: "订单号" }]}><text>类型</text></Popover>} /></RootPortalHost>;',
      "在 Search 等有层叠边界的组件插槽中使用时，开启 rootPortal 并配置 RootPortalHost，让菜单显示在后续输入框之上。",
    ),
  ),
  toast: g(
    "轻提示用于短暂反馈操作结果，支持文字、成功、失败和持续加载等状态。默认在底部安全区上方80px显示；单行最小高36px，宽度不超过400px和窗口减左右各16px，长文本自然增高；默认持续2000ms，加载可持续显示。`effect=\"glass\"` 支持直接传入，也可放入 `useToast().show({ msg, effect: \"glass\" })` 的调用选项。文字和默认图标跟随当前主题。",
    "Toast",
    e(
      "基础用法",
      "绑定提示实例",
      'const toast = useToast(); return <><Button label="显示提示" onTap={() => { \'background only\'; toast.show("这是一条提示"); }} /><Toast {...toast.props} /></>;',
      "useToast 返回控制方法与 props，需把 props 绑定到 Toast 实例。",
    ),
    e(
      "组件状态",
      "成功与加载",
      'const toast = useToast(); return <><Button label="成功" onTap={() => { \'background only\'; toast.success("保存成功"); }} /><Button label="加载" onTap={() => { \'background only\'; toast.loading("加载中"); }} /><Button label="关闭" onTap={() => { \'background only\'; toast.close(); }} /><Toast {...toast.props} /></>;',
    ),
  ),
  tooltip: g(
    "文字提示用于解释图标或控件含义，在触发元素附近展示简短说明。",
    "Tooltip",
    e(
      "基础用法",
      "点击查看说明",
      'return <Tooltip content="这里是帮助信息"><Button label="帮助" /></Tooltip>;',
    ),
    e(
      "组件样式",
      "方向与关闭按钮",
      'return <Tooltip content="点击关闭按钮隐藏" placement="top" showClose><Button label="顶部提示" /></Tooltip>;',
    ),
  ),
  "drop-menu": g(
    "下拉菜单适合筛选和排序，由 DropMenu 容器与多个 DropMenuItem 组成。在 `DropMenuItem` 上用 `effect=\"glass\"` 设置下拉面板背板。",
    "DropMenu DropMenuItem",
    e(
      "基础用法",
      "单项筛选",
      'const [value, setValue] = useState<string | number>(0); return <DropMenu><DropMenuItem value={value} onChange={event => { \'background only\'; setValue(event.value); }} options={[{ value: 0, label: "全部商品" }, { value: 1, label: "新款商品" }]} /></DropMenu>;',
    ),
    e(
      "内容形态",
      "自定义筛选内容",
      'return <DropMenu><DropMenuItem title="筛选"><text>自定义筛选内容</text></DropMenuItem></DropMenu>;',
    ),
  ),
  dialog: g(
    "对话框用于确认操作、展示提醒或收集简单输入，支持异步确认与自定义内容。默认宽度为窗口减32px、上限400px，圆角32px；高度上限为扣除状态栏与底部安全区后的90%，长内容通过原生 scroll-view 滚动。3个及以上操作默认纵向排列，显式 actionLayout 优先，操作顺序和回调下标保持传入顺序。prompt 的草稿不会因父组件重新创建校验函数而清空；等待异步确认时继续编辑会取消旧确认，保留新草稿并需要再次确认。关闭、重开、卸载、外部输入或校验规则替换后，旧异步结果不提交。`effect=\"glass\"` 支持直接传入，也可作为 `useDialog` 的调用选项，材质覆盖对话框背板。",
    "Dialog",
    e(
      "组件类型",
      "消息提醒",
      'const dialog = useDialog(); return <><Button label="显示提醒" onTap={() => { \'background only\'; void dialog.alert({ title: "提示", msg: "操作已完成" }); }} /><Dialog {...dialog.props} /></>;',
    ),
    e(
      "组件类型",
      "确认操作",
      'const dialog = useDialog(); return <><Button label="删除" onTap={async () => { \'background only\'; try { await dialog.confirm({ title: "删除确认", msg: "确定删除这条记录吗？" }); console.log("已确认"); } catch { console.log("已取消"); } }} /><Dialog {...dialog.props} /></>;',
    ),
    e(
      "组件样式",
      "按钮主题",
      'return <Dialog show={false} title="操作确认" msg="请选择操作" theme="button" />;',
    ),
  ),
  "action-sheet": g(
    "动作面板从底部展示操作选项，支持列表、宫格面板、取消和自定义内容。`effect=\"glass\"` 给面板背板应用较厚的玻璃材质。",
    "ActionSheet",
    e(
      "组件类型",
      "操作列表",
      'const [show, setShow] = useState(false); return <><Button label="更多操作" onTap={() => { \'background only\'; setShow(true); }} /><ActionSheet show={show} onChange={setShow} title="请选择操作" actions={[{ name: "收藏" }, { name: "分享" }]} cancelText="取消" onSelect={selection => { \'background only\'; console.log(selection); }} /></>;',
    ),
    e(
      "组件样式",
      "面板标题",
      'return <ActionSheet show={false} title="更多操作" cancelText="取消" actions={[{ name: "查看详情" }]} />;',
    ),
  ),
  popup: g(
    "弹出层用于展示临时操作或内容，支持多个弹出方向、遮罩、圆角、左侧标题和右上角圆形关闭按钮。`effect=\"glass\"` 和 `glass` 可设置面板背板，关闭按钮可独立配置。设置 `backdropBlur={4}` 模糊蒙层后方的内容，单位为 px，默认 0。该参数在 `modal={false}` 时无效。",
    "Popup",
    e(
      "组件样式",
      "Liquid Glass 关闭按钮",
      'return <Popup show={false} title="等级权益" closable closeButtonEffect="glass"><text>弹层内容</text></Popup>;',
      'closable 启用的右侧关闭按钮默认使用 Liquid Glass，closeButtonEffect="default" 恢复普通样式；closeButtonGlass 可覆盖 blurRadius、style、interactive、backgroundColor、borderColor、borderWidth，closeIconColor 可调整图标颜色。按钮保持40px、图标24px以及顶部和右侧16px边距。iOS 26+且宿主支持时显示原生玻璃，Android使用背景模糊，H5保留半透明外观；材质不改变关闭原因、遮罩及嵌套层级。',
    ),
    e(
      "组件类型",
      "基础弹层",
      "const [show, setShow] = useState(false); return <><Button label=\"打开弹层\" onTap={() => { 'background only'; setShow(true); }} /><Popup show={show} onChange={setShow} title=\"等级权益\" closable><text>弹层内容</text></Popup></>;",
    ),
    e(
      "布局能力",
      "底部弹出",
      'return <Popup show={false} title="等级权益" position="bottom" round closable safeAreaInsetBottom><text>底部内容</text></Popup>;',
    ),
  ),
  overlay: g(
    "遮罩层用于突出前景内容并阻隔背景交互，支持显示控制、过渡和自定义层级。设置 `backdropBlur={4}` 模糊背景，默认 0。H5 使用 `registerDaisuWebComponents()` 注册浏览器能力。宿主缺少背景模糊能力时使用普通遮罩。",
    "Overlay",
    e(
      "基础用法",
      "点击关闭遮罩",
      "const [show, setShow] = useState(false); return <><Button label=\"显示遮罩\" onTap={() => { 'background only'; setShow(true); }} /><Overlay show={show} onTap={() => { 'background only'; setShow(false); }} /></>;",
    ),
    e(
      "内容形态",
      "自定义内容",
      'return <Overlay show={false}><view style={{ marginTop: "120px", padding: "20px" }}><text>前景内容</text></view></Overlay>;',
    ),
  ),
  "count-to": g(
    "数字滚动通过补间动画展示数值变化，可用于统计数据、金额和指标。",
    "CountTo",
    e("基础用法", "数字动画", "return <CountTo startVal={0} endVal={2026} />;"),
    e(
      "组件样式",
      "金额格式",
      'return <CountTo startVal={0} endVal={12345.67} decimals={2} prefix="￥" />;',
    ),
  ),
  "count-down": g(
    "倒计时用于显示剩余时间，支持格式化、毫秒显示和命令式控制。",
    "CountDown",
    e("基础用法", "显示剩余时间", "return <CountDown time={3600000} />;"),
    e(
      "组件样式",
      "自定义格式",
      'return <CountDown time={90000} format="mm:ss" />;',
    ),
  ),
  notify: g(
    "消息通知用于展示页面级状态，支持成功、警告、失败以及不同位置和外观。",
    "Notify",
    e(
      "基础用法",
      "绑定通知实例",
      'const notify = useNotify(); return <><Button label="显示通知" onTap={() => { \'background only\'; notify.showNotify("这是一条通知"); }} /><Notify {...notify.props} /></>;',
    ),
    e(
      "组件状态",
      "成功通知",
      'const notify = useNotify(); return <><Button label="保存成功" onTap={() => { \'background only\'; notify.showNotify({ type: "success", message: "信息保存成功" }); }} /><Notify {...notify.props} /></>;',
    ),
  ),
  circle: g(
    "环形进度条用于展示完成比例，支持颜色、线宽、动画和自定义中间内容。",
    "Circle",
    e("基础用法", "显示进度", "return <Circle value={60} />;"),
    e(
      "组件样式",
      "自定义颜色与内容",
      'return <Circle value={75} color="#12b886"><text>75%</text></Circle>;',
    ),
  ),
  progress: g(
    "进度条用于展示任务完成情况，支持文字位置、状态颜色和自定义进度样式。",
    "Progress",
    e("基础用法", "显示进度", "return <Progress percentage={60} />;"),
    e(
      "组件样式",
      "自定义颜色",
      'return <Progress percentage={80} color="#12b886" />;',
    ),
  ),
  loading: g(
    "加载指示器用于告知用户正在处理任务，支持圆环、旋转线条、圆点和波浪样式。",
    "Loading",
    e(
      "组件类型",
      "加载动画",
      'return <><Loading type="circular" /><Loading type="spinner" /><Loading type="dots" /><Loading type="wave" /></>;',
    ),
    e(
      "组件样式",
      "颜色与尺寸",
      'return <Loading color="#12b886" size={32} />;',
    ),
    e(
      "内容形态",
      "加载文案",
      'return <><Loading text="加载中" /><Loading text="加载中" direction="horizontal" /></>;',
    ),
    e(
      "布局对齐",
      "跟随父容器居中",
      'return <view style={{ height: "160px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}><Loading size={32} /></view>;',
      "Loading 的 align-self 默认 auto，跟随父容器的 align-items，不强制靠左；水平居中由父容器 alignItems:center 决定，垂直居中需要父容器有确定高度并设置 justifyContent:center。父容器使用 stretch 时，Loading 外层可能占满交叉轴，图形和文案仍按自身尺寸居中；确需保持靠左、靠右或独立尺寸时，可通过 style.alignSelf 或 className 明确设置。按钮、上传、列表尾部、Toast 和选择弹层继续由各自容器控制布局。",
    ),
  ),
  empty: g(
    "缺省提示用于展示无数据、网络异常或搜索无结果等状态，可组合图片、文案与底部操作。",
    "Empty",
    e(
      "组件类型",
      "缺省状态",
      'return <Empty icon="no-content" tip="暂无内容" />;',
    ),
    e(
      "内容形态",
      "自定义图片和操作",
      'return <Empty image={<Icon name="no-result" size={100} />} tip="未找到相关内容" bottom={<Button label="重新搜索" />} />;',
    ),
    e(
      "组件样式",
      "图标尺寸",
      'return <Empty icon="no-message" tip="暂无消息" iconSize={140} />;',
    ),
  ),
};
