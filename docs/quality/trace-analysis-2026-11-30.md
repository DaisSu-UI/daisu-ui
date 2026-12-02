# Android Lynx Trace 分析（2026-11-30）

本报告来自 PCT-AL10 / Android 10 / Lynx 4.0 / 官方 Explorer 的实际录制。它记录已经定位的问题和剩余瓶颈，不代表全库性能验收通过，也不替代 Flutter profile/release 对照。

## 结论

输入场景原有大量伪类样式刷新：`TouchEventHandler::HandlePseudoStatusChanged [slice id: 3530]` 单次 137.58ms。将 Demo 剩余的两处 `:active` 改为已有按压状态后，后续输入样本中同类事件最长为 0.14ms，见 `TouchEventHandler::HandlePseudoStatusChanged [slice id: 8503]`。键盘窗口变化仍存在主线程长帧，首次加载也明显偏慢，因此不能宣称掉帧已经消除。

## 证据与版本

原始目录为 `artifacts/trace-watch/2026-11-30T07-13-58-276Z/`。本次记录到第 85 段断线前，84 段下载、解析有效，共 5,122,572 个事件、78,946,083 字节，录制区间合计约 2,563.25 秒；有效段均明确返回无数据丢失。段间结束、下载和解析有间隙，本轮最大间隙 3,113ms。

第 85 段在结束时返回 `Trace stream closed before Tracing.tracingComplete was received`，没有有效文件，不纳入统计。设备日志同时记录 DebugRouter 协议头不匹配；这是实际连接中断，不能将脚本已启动当成仍在持续录制。重连后的运行必须使用新目录和新的 Bundle 摘要。

| 变体 | Bundle SHA-256                                                     | 用途                                                           |
| ---- | ------------------------------------------------------------------ | -------------------------------------------------------------- |
| A    | `e639d4b7784fa9875f1b71264fc61f0b30848c603785354dae1ae3777e9fe11d` | 第 2 段输入场景                                                |
| B    | `7afdbfbd84c5845cfeb35d8c2a735d4bbea7f47fa5a8268ef47d333272d18905` | 第 46 段首次加载、第 47 段输入；移除 CSS active，修正 FAB 角度 |
| C    | `0ee51293f2ebe2a511815bbe894b1413fdc99ffec11de0bb3d065ecd8e00c626` | 路由手势和嵌套示例修复后的批量验收                             |
| D    | `5f875365d980b4554d5af96043358323e9f70b6ec69c99b5bce272d258446094` | Signature SVG 透明背景修复；新运行第 4 段 Table 对照           |
| E    | `cedce370db3d2f8b4e0dfb62bcd5d34b5c4d492636b9e574de2db3662d81b99c` | Table 测量提交批处理；新运行第 20 段                           |
| F    | `921735727209eb36a8a2bf274237007d977026186c2eb2cd8cf905b19d17ebb9` | Swiper 阻止路由返回冲突；新运行第 51 段                        |

录制器 manifest 中的 Bundle 摘要是启动时的参考值，不会随构建自动变化。具体变体和操作见 `artifacts/native-acceptance/android-pct-al10/trace-variant-{b,c,d,e,f}.json` 与 `trace-actions.json`；不能把整个录制归为单一版本。

## 输入长任务

Trace 内主线程为 `m.lynx.explorer`，后台为 `Lynx_JS`，布局 / 引擎工作在 `Lynx_TASM5`。下表的 slice ID 都只在指定分段内有意义。

| 分段 | 线程       | 事件                                                                |         耗时 | 说明                                   |
| ---- | ---------- | ------------------------------------------------------------------- | -----------: | -------------------------------------- |
| 0002 | Lynx_TASM5 | `MessageLoop::FlushTasks [slice id: 3520]`                          |     215.14ms | 包含后续多项工作，不能与子事件耗时相加 |
| 0002 | Lynx_TASM5 | **`TouchEventHandler::HandlePseudoStatusChanged [slice id: 3530]`** | **137.58ms** | 主要问题，导致大范围样式刷新           |
| 0002 | Lynx_TASM5 | `ElementManager::OnPatchFinishInnerForFiber [slice id: 3533]`       |     137.31ms | 上述伪类事件的子链                     |
| 0047 | Lynx_TASM5 | `TouchEventHandler::HandlePseudoStatusChanged [slice id: 8503]`     |       0.14ms | B 变体该段中同类事件的最大值           |
| 0047 | 主线程     | `Choreographer#doFrame [slice id: 3900]`                            |      31.58ms | 键盘 / 窗口变化期间仍有长帧            |
| 0047 | 主线程     | `traversal [slice id: 3904]`                                        |      31.34ms | 此帧主要阶段                           |
| 0047 | 主线程     | `transact[android.view.IWindowSession:9] [slice id: 3913]`          |       9.38ms | 窗口系统调用                           |
| 0047 | 主线程     | `transact[android.view.IWindowSession:4] [slice id: 3907]`          |       7.69ms | 另一项窗口系统调用                     |
| 0047 | 主线程     | `draw [slice id: 3966]`                                             |       9.09ms | 同帧绘制                               |

第 2 段的 `TouchEventHandler::HandlePseudoStatusChanged [slice id: 3530]` 下有 1,568 次 FlushActions、1,433 次 FlushSelf、1,406 次 HandleSetStyle，布局本身约 0.91ms。大量样式工作和嵌套遍历是该事件的主要特征；没有取得 ReactLynx 组件级 diff profile，不能据此归因为 React 重渲染。嵌套 inclusive 时间之和不是墙钟耗时。

第 47 段同类伪类事件已经降为亚毫秒，样本中没有超过 16ms 的 Lynx 引擎 / JS 任务；主线程仍有多项超过 16ms 的帧。B 场景三次聚焦、ASCII 输入和收键盘操作比 A 更密集，且存在 Trace 与设备状态差异：这支持“伪类刷新路径明显缩短”，不支持按两组数字计算整体帧率提升百分比。

B 的系统 gfxinfo 原文保存于 `trace-input-b-gfxinfo.txt`：144 帧、34 项 Android Janky、P95 20ms、P99 53ms。它不是零掉帧，也不与较慢节奏、未开启 Trace 的旧样本直接比较。

对应 SQL 结果：`0002-long-tasks.json`、`0002-pseudo-descendants.json`、`0002-interaction-window.json`、`0047-long-tasks.json`、`0047-keyboard-main.json`。

## 首次加载

第 46 段的 `LynxEngine::LoadTemplate [slice id: 2454]` 为 2,579.08ms。这个量级与进入页面后需等待数秒的观察一致，但不等同于已经测得页面 TTI。

| 阶段            | 事件                                                           |           耗时 | 说明                                    |
| --------------- | -------------------------------------------------------------- | -------------: | --------------------------------------- |
| 加载整体        | `LynxLoadTemplate [slice id: 2458]`                            |     2,578.97ms | 包含下列阶段，不与子项相加              |
| VM 执行         | `VMExecute [slice id: 2660]`                                   |       318.91ms | 包含 `LepusNG.Execute [slice id: 2665]` |
| 构建首帧 DOM    | **`LynxDomReady [slice id: 4738]`**                            | **2,238.63ms** | 首要待优化阶段                          |
| 调用链          | `QuickContext::GetAndCall [slice id: 4771]`                    |     1,924.03ms | 需要组件级 profile 进一步归因           |
| 样式 / 布局提交 | `ElementManager::OnPatchFinishInnerForFiber [slice id: 53296]` |       314.31ms | 仍有大量节点工作                        |
| CSS 解码        | `DecodeCSSFragment [slice id: 4894]`                           |        39.98ms | 属于首次样式获取链                      |
| 布局            | `LayoutContext.Layout [slice id: 121055]`                      |        20.44ms | 并非占据全部加载时间                    |

`Timing::Mark.loadBackgroundStart [slice id: 4792]` 到 `Timing::Mark.loadBackgroundEnd [slice id: 37693]` 为约 869.41ms，与首帧流水线并行，不串行相加。当前查询尚未建立完整 FCP/FMP/TTI 指标及所有阶段的空闲间隙，不能发布完整启动指标结论。

对应结果为 `0046-startup.json`、`0046-startup-breakdown.json`。

## Sticky 滚动样本

第 23 段为旧 A 变体的 Sticky 操作区间，仍有明显长任务。与输入样本不同，这一段存在 ReactLynx diff 标记，但组件名已经压缩，尚未取得与 A 产物一致的可读 profile / 源映射，不能把这些名称直接映射到某个公开组件。

| 线程       | 事件                                                              |     耗时 | 说明                                       |
| ---------- | ----------------------------------------------------------------- | -------: | ------------------------------------------ |
| Lynx_TASM2 | `MessageLoop::FlushTasks [slice id: 230675]`                      | 237.54ms | 包含多项顺序执行的工作                     |
| Lynx_TASM2 | `TouchEventHandler::HandlePseudoStatusChanged [slice id: 231874]` |  50.68ms | 同样受旧 Demo 伪类路径影响                 |
| Lynx_TASM2 | `ReactLynx::patch [slice id: 277862]`                             |  45.01ms | 同一大任务内的更新提交                     |
| Lynx_JS    | `JsTaskAdapter::SetTimeout [slice id: 108033]`                    | 102.86ms | 另一项 JS 长任务，不与上表引擎任务直接相加 |
| Lynx_JS    | `ReactLynx::diff::T$ [slice id: 108040]`                          |  29.82ms | 名称压缩，尚未归因到源码组件               |
| Lynx_JS    | `ReactLynx::commit [slice id: 108522]`                            |  72.74ms | 该 JS 任务的主要子阶段                     |

这说明“画面可以滚回原位”仍不足以判定 Sticky 性能通过。后续应使用可读 ReactLynx profile 检查父级 scrollTop 更新、测量与提交的实际次数，再比较去除伪类后的同节奏滚动。证据为 `0023-sticky-long-tasks.json` 和 `0023-sticky-descendants.json`；禁止使用其它 Bundle 的源映射猜测 A 变体的压缩函数。

## 重新连接后的 Table 对照

用户恢复后的运行目录是 `artifacts/trace-watch/2026-11-30T08-30-31-712Z/`。下列编号均属于这个新目录。第 4 段 D 与第 20 段 E 在同一设备、浅色 Table 详情、全新打开场景采集，两段均下载解析有效且无 data loss。录制开启状态相同，但只有各一次样本，设备负载和缓存没有做随机交叉控制。

| 阶段              | D / 第 4 段                                             | E / 第 20 段                                            | 判断                                                |
| ----------------- | ------------------------------------------------------- | ------------------------------------------------------- | --------------------------------------------------- |
| Wait for Update   | 未建立对齐 timing_flag                                  | 未建立对齐 timing_flag                                  | 不输出完整 FCP/FMP/TTI 对照，改查可比加载链与长任务 |
| 加载整体          | `LynxEngine::LoadTemplate [slice id: 3162]` 10,200.87ms | `LynxEngine::LoadTemplate [slice id: 5176]` 7,852.80ms  | 仍明显偏慢；不将单次差值视作稳定收益                |
| 首帧 DOM          | `LynxDomReady [slice id: 8967]` 9,824.72ms              | `LynxDomReady [slice id: 11108]` 7,475.64ms             | 主要时间仍在首帧构造链                              |
| VM 调用           | `QuickContext::GetAndCall [slice id: 9001]` 8,343.68ms  | `QuickContext::GetAndCall [slice id: 11175]` 6,312.03ms | 属于上述链，不相加                                  |
| 后台启动          | `LoadJSApp [slice id: 27322]` 2,378.19ms                | `LoadJSApp [slice id: 30644]` 1,626.82ms                | 与引擎链可能并行，不相加                            |
| layoutchange 总数 | 1,322                                                   | 1,337                                                   | 事件频率未改善，批处理不等于减少原生事件            |

D 真机曾显示 code 20401、`JSContext#CoreContext#__SendPageEvent`、`count_in_window=800`。E 只将单元格测量状态提交合并为 16ms 一次，6 项 Table 单测通过；E 稳定首屏没再见黄色告警，但 Trace 事件数未下降，不能宣布已根治频率问题。Demo 同页挂载 14 张表格，是下一步应隔离的复现场景；需分别记录单表与多表的节点、测量与启动负担，不能把示例整页数据直接解释为单表最小性能。

原始查询：`0004-table-event-args.json`、`0004-table-long-tasks.json`、`0020-table-event-args.json`、`0020-table-long-tasks.json`。E 段 SHA-256 为 `e6831d55c8c40c6486490468bc3405afce4c445d5624f6e831d09372a43e3670`。

## Swiper 手势与长任务（F）

E 轮播向右滑动时，触摸开始冒泡给 RouterView，在 Android 逻辑 x=40–72 的返回区域误启动页面返回。F 将 Swiper 根的 touchstart 改为 catch，保留清除旧分页请求的逻辑与点击冒泡；12 项 Swiper 单测通过。真机从物理 x=160（逻辑约 53）起滑，卡片、双滑块分别往返 6 次均保持详情页，空白处返回和竖向滚动仍有效。E 的误返回样本没有完成相同场景，不能与 F 计算性能差值。

F 的第 51 段为 08:57:06.803Z–08:57:39.866Z，动作 08:57:15.249Z–08:57:30.240Z；687,239 个事件、10,437,187 字节，无 data loss，SHA-256 `d21b0b6fd1786a4366173203e84020266d0c2ebde4c03685d7b9b8a2f0caf4eb`。该段包含滑动前后的 Demo 自动播放，不是隔离单个实例的微基准。

| 线程       | 事件                                              |     时长 | 判断                                                          |
| ---------- | ------------------------------------------------- | -------: | ------------------------------------------------------------- |
| Lynx_TASM3 | `MessageLoop::FlushTasks [slice id: 71117]`       | 610.11ms | 引擎任务仍过长，需追踪内部多项工作                            |
| Lynx_TASM3 | `ReactLynx::patch [slice id: 646124]`             | 265.93ms | 一项提交更新链，不与其父任务相加                              |
| Lynx_JS    | `ReactLynx::commit [slice id: 306522]`            | 121.82ms | 后台提交仍是待优化项                                          |
| Lynx_JS    | `ReactLynx::diff::SwiperFrame [slice id: 662196]` |  97.90ms | 带有可读部件标记，不能据此把全部 inclusive 耗时归到其自身代码 |

该段有 82 次 commit、82 次 SwiperFrame diff；布局事件 2,511 次，最长约 8.14ms。这是进一步检查自动播放实例、分页状态更新及 nativeLayer 失效条件的依据，尚不足以将全部卡顿归因于某个 Hook。原始查询为 `0051-swiper-f-long-tasks.json`、`0051-swiper-f-render-counts.json`、`0051-swiper-f-commit-frames.json`。

系统采样为 541 帧、24 项 Android Janky（4.44%），P95 16ms、P99 19ms，deadline missed 0。deadline missed 0 不等于 Janky 0；截图只确认取样时图片可见，设备没有 screenrecord 命令，未完成逐帧闪白验收。

## 下一步

1. 高：保持按压状态使用显式 class 的修复，并用同设备、同节奏重复聚焦测试；加入未开启 Trace 的对照。
2. 高：针对首帧 DOM 构造启用 ReactLynx profile，核对隐藏保活页面和复杂示例的实际节点量；先定位组件，再决定延迟挂载或分包，避免凭调用栈名称直接重构全库。
3. 高：在实际 Flutter profile/release 宿主复测键盘长帧，关联窗口调整和绘制；Explorer 的窗口系统调用不能直接归咎于 Input 组件状态。
4. 高：先隔离单表与 14 表 Demo 的启动链，降低测量事件负担；Swiper 继续沿已记录的 patch / commit 长任务追踪，先验证再优化。
5. 中：恢复的连接继续分段监听，保存 client、会话、动作与 Bundle 摘要；对失效段保留错误，不填充成通过样本。

完整功能与平台范围见 [Android 验收记录](./android-explorer-2026-11-30.md) 和 [原生验收规范](./native-acceptance.md)。

## 主线程测量与可见区域挂载复测（H / I）

F 再次复现 Table code 20401，说明 E 仅在背景线程合并状态仍会产生过多跨线程事件。H 将单元格 layoutchange 缓存与 RAF 聚合放到主线程，每帧只通过 runOnBackground 提交一批；第 99 段仍有 1,337 次原生 layoutchange，但 SendPageEvent 仅 78 次，未再出现黄色频率提示。RAF 未调度值必须为 null，G 使用 undefined 导致未调度，是失败中间样本。

| 变体 / 段 | 事件 | 时长 | 解释 |
| --- | --- | ---: | --- |
| H / 0099 | `LynxEngine::LoadTemplate [slice id: 3495]` | 8,395.40ms | 全部表格仍同时挂载，启动依然慢 |
| I / 0114 | `LynxEngine::LoadTemplate [slice id: 138159]` | 2,609.78ms | Demo 表格按接近视口挂载，逐段滚动后全部可见 |
| I / 0114 | `LynxDomReady [slice id: 140437]` | 2,283.43ms | 嵌套于启动链，不能与上一项相加 |
| I / 0114 | `LoadJSApp [slice id: 158262]` | 790.83ms | 后台启动阶段，非完整 FMP |
| I / 0120 | `MessageLoop::FlushTasks [slice id: 149783]` | 31.41ms | 滑动样本中的 JS 长任务，仍待复测 |
| I / 0120 | `JsTaskAdapter::SetTimeout [slice id: 149796]` | 30.89ms | 嵌套任务，不解释为业务 Web timer |

Swiper I 使默认翻页保持原生滑块层和事件回调稳定；Demo 离屏暂停 autoplay。第 120 段 commit 最大 1.42ms、patch 最大 15.71ms、SwiperFrame diff 最大 20.57ms；原始查询 `0120-swiper-I-long-tasks.json`、`0120-swiper-I-render-counts.json` 保留各事件 ID。另有 GC 38.71ms，`Background young concurrent copying GC [slice id: 319166]`；不得全部归因于业务组件。该段只覆盖滑动的大部分区间，分段间隙未补造。

带逐次截图的 I 样本为 836 帧 / 49 Janky，P95 17ms / P99 21ms；无逐次截图的独立样本为 629 帧 / 21 Janky，P95 15ms / P99 18ms、deadline missed 3。与 F 不是严格隔离变量的多轮基准，不输出稳定收益百分比，也没有逐帧无闪白证据。Table 各一次 H / I 启动值只说明本次观测。


## QR 首屏与导出预览（R → S）

R 的二维码页在 5 秒采集点仍为空白，随后才渲染；不存在永久空白的证据，但首屏过慢。对应第 218 段 `LynxEngine::LoadTemplate [slice id: 3573]` 为 8,406.58ms、`LynxDomReady [slice id: 6520]` 为 8,031.58ms，`LoadJSApp [slice id: 18439]` 为 2,022.72ms。主线程渲染调用链 `QuickContext::GetAndCall [slice id: 6555]` 为 7,729.96ms，内部缺少足以区分编码函数与各示例自身开销的细粒度切片，不能把这 7.73 秒全部归因于编码器。

S 在 Demo 按可见区域逐段挂载 11 个二维码，保留已挂载内容。第 226 段 `LynxEngine::LoadTemplate [slice id: 1075]` 为 2,725.20ms、`LynxDomReady [slice id: 1517]` 为 2,400.65ms；`LoadJSApp [slice id: 17975]` 为 850.81ms。4 秒时首屏内容可见，逐段滚动后其余 Logo / 三种码点 / 渐变 / 背景 / 导出均能显示。各阶段 inclusive 耗时不可相加；每版一次、同设备且开启 Trace 的场景值不构成稳定提升比例或正式 FMP 基准。

查询原文：0218-qr-R-long-tasks.json、0218-qr-R-render-descendants.json、0226-qr-S-long-tasks.json。导出预览另有与性能无关的格式错误：R 把 SVG data URL 交给位图 Img；S 解码给 svg.content 后实际导出及内嵌 Logo 均可见。H5 两主题新增滚入挂载 / PNG 导出断言共 2 项通过。SVG 原生预览、浏览器 PNG 合成与宿主相册保存是不同能力。


## Tour功能修复后的长任务（AH / 0320）

第0320段为AH四步操作区间，线程模型为主UI线程、独立Lynx_TASM2和Lynx_JS。`ReactLynx::patch [slice id: 2174]`为77.215ms，位于`TemplateAssembler::CallLepusMethod [slice id: 2162]`77.674ms内；两者不能相加。其后代`FiberFlushElementTree [slice id: 2598]`仅4.643ms、`LayoutContext.Layout [slice id: 2990]`2.190ms，不能把全部77ms归因于布局或样式计算。另有JS `ReactLynx::diff::Fy [slice id: 38546]`67.892ms，后代`ReactLynx::diff::eG [slice id: 38553]`62.398ms。

该版本的函数名已压缩，缺少与AH精确匹配的源码定位；当前证据只说明提交及diff存在长任务，尚不足以确定某个业务Hook或函数，性能不判通过。建议在精确匹配的诊断构建中补充可读组件名或JS Profile，先定位再优化。查询：0320-tour-AH-threads.json、0320-tour-AH-long-tasks.json、0320-tour-AH-descendants-2174.json、0320-tour-AH-descendants-38546.json。

原08:30录制最终在第0371段结束失败，未收到Tracing.tracingComplete；最后一段不计有效。2026-12-01重新启动独立录制目录，不能把断线期间的功能截图算成连续性能证据。
