# Lynx Trace 分析增量（2026-12-01，性能未通过）

## Sticky AS 往返滚动

采样目录 `artifacts/trace-watch/2026-12-01T01-37-08-311Z/`，第 0067 段，SHA-256 `cf0aa51a649a3522f2ec6b673f71d9cd21ce9131d5a17a0b711b75879c0f6f68`。对应 AS Bundle 与动作时间见设备目录和 round3 actions。线程模型是独立 TASM 引擎线程、Lynx_JS 背景线程和 Android UI 主线程。

旧 AS 局部下4上4采样中能回到起始区域、静止后无持续绘制，但未证明穿越全部容器边界；后续 BB 完整边界复测失败，见下文。渲染更新仍有长任务。当前证据不足以把长耗时归因为布局，不能以功能恢复或单次静止样本宣布性能通过。

| 线程 | 事件 | 时长 / 数量 | 判断 |
| --- | --- | --- | --- |
| Lynx_TASM5 | `TemplateAssembler::CallLepusMethod [slice id: 7608]` | 103.726ms | 更新长任务 |
| Lynx_TASM5 | `ReactLynx::patch [slice id: 7644]` | 102.548ms | 上一事件后代；不能相加 |
| Lynx_TASM5 | `FiberFlushElementTree [slice id: 8423]` | 3.276ms | patch 后代，无法解释全部耗时 |
| Lynx_JS | `ReactLynx::diff::N7 [slice id: 24975]` | 73.441ms | 压缩名不直接归为某个业务函数 |
| Lynx_JS | `ReactLynx::diff::StickyFrame [slice id: 25002]` | 65.598ms | diff 后代；不能相加 |
| 引擎 / UI | `UIOwner.invokeUIMethodForSelectorQuery.view.boundingClientRect [slice id: 10140]` | 同名456次，单次最大0.207ms | 存在多次原生测量，不能由此推断全部长任务来自测量 |

查询保存为设备 `round3-2026-12-01/sticky-as-0067-{threads,aggregate,long-tasks,patch-descendants,js-descendants,measurement}.json`。应进一步核对未覆盖的 patch 自耗时、调度 / GC 与完整调用链，再决定优化；避免通过降低帧率或删功能掩盖卡顿。

后续按直接子事件计算，`ReactLynx::patch [slice id: 7644]` 有97.847ms未被子事件覆盖，`ReactLynx::diff::StickyFrame [slice id: 25002]` 有62.029ms未被子事件覆盖，而其 `ReactLynx::render::StickyFrame [slice id: 25003]` 只有0.083ms。这些差额是缺少细分事件的墙钟区间，不能直接当作组件函数独占CPU。对应 `thread_state` 窗口没有返回引擎线程状态，无法进一步区分脚本、GC和调度等待；查询见 `sticky-as-0067-{self-time,patch-direct-children,patch-scheduling}.json`。

系统 gfxinfo 在稳定后单独 reset。下滑4次、上滑4次的采样共1,211帧，Android Janky 6帧（0.50%）、P95 13ms、P99 15ms、deadline missed 5。采样包含操作间隔，不能当作固定负载基准；Janky 不等于精确丢帧数。另一次静止2.5秒采到0帧，分位数占位值4950ms无统计意义，不作FPS或慢帧结论。

## CountTo AQ / AR

同一录制目录第0001段中，AQ实例391的 `TemplateAssembler::CallLepusMethod [slice id: 169430]` 及同实例合计875次，首末跨度1.865秒；各数字实例独立毫秒定时器造成频繁更新。AR将毫秒计时回调合并为共享时钟，9实例并发仍保持暂停 / 继续 / 结束 / 重置独立，测试验证运行时只保留一份计时器。

第0011段AR实例393仍有581次同类更新，跨度1.600秒，代表事件 `TemplateAssembler::CallLepusMethod [slice id: 529564]`。两个窗口覆盖时间及首屏阶段不同，不能直接计算提升百分比；共享背景时钟也不等于ReactLynx合并全部组件的原生patch。因此该性能问题仍待复查，不能因功能测试通过关闭。

旧目录 `2026-12-01T00-51-47-229Z` 第0069、0070段热路径为CountDown，并不能直接用于归因CountTo。旧第0070段能解析但结束调用报错，连续性限制见当日设备报告。

## RichText AS 长文章

普通录制目录 `2026-12-01T01-37-08-311Z/` 第0097段，SHA-256 `d36ac48ef93f78e2e428201c796779d8af7ea91c50d5f7d2131483e9da2ce86a`。对应展开完整手记及章节跳转；引擎、背景 JS 和 Android UI 仍分属不同线程。章节末尾跳转的越界反馈已在 AV / AW Demo 中修正，但这一功能修复不能关闭长文章的性能问题。

| 线程 | 事件 | 时长 | 判断 |
| --- | --- | --- | --- |
| Lynx_JS | **`ReactLynx::diff::_$ [slice id: 11400]`** | **201.754ms** | 组件 diff 长任务，压缩名尚未可靠映射 |
| Lynx_JS | `ReactLynx::diff::_$ [slice id: 15998]` | 185.368ms | 另一 diff 长任务，不与前者合并为一次耗时 |
| Lynx_TASM0 | `TemplateAssembler::CallLepusMethod [slice id: 15939]` | 143.423ms | 更新渲染长任务，尚不能归因为布局 |
| Lynx_TASM0 | `TemplateAssembler::CallLepusMethod [slice id: 24998]` | 107.407ms | 后续更新仍有长任务 |
| Lynx_JS | `ReactLynx::diff::N7 [slice id: 13440]` | 58.873ms | 第一项后代；不可和祖先相加 |

查询原文保存到设备 `round3-2026-12-01/richtext-as-0097-{threads,long-tasks,diff-descendants}.json`。本轮系统 gfxinfo 共139帧、Janky 2（1.44%）、P95 14ms、P99 17ms、deadline missed 0；该帧样本不能抹去背景 diff 和引擎长任务。AS 没有同次构建的可用映射，禁止借用后续 AZ 的 source map 解释 AS 压缩函数名。下一步在同次构建中重录展开、目录定位和图片尺寸回调，核对完整文章是否被重复 diff，再决定隔离局部状态的范围。

## QuickJS 函数采样：已获得实际事件，判定修正

目录 `2026-12-01T02-31-11-240Z/` 第0097段对应 AZ Toast 初次打开，SHA-256 `cd33fb5a49a58a4807b47b6cb246f8f7d9274ccd3f7e0dde277f3841929e1909`。请求配置为 `quickjs`、interval 1000。查询确认 **33,694 条 `jsprofile` 事件**，含主线程和背景线程函数以及源码位置。此前只因 `cpu_profile_stack_sample` 为0就推断没有函数采样，判定不充分；本段已证实采样确实返回。

| 线程 | 事件 | 录制中跨度 | 分析边界 |
| --- | --- | --- | --- |
| Lynx_TASM2 | `LynxEngine::LoadTemplate [slice id: 8310]` | 5,656.944ms | 含开启函数采样时的额外开销，不等同于正常启动基线 |
| Lynx_TASM2 | `renderPage [slice id: 11151]` | 4,641.412ms | `jsprofile`，原始位置 `file:///main-thread.js:2032:0`；没有 debug-info，不能按普通源码行映射 |
| Lynx_JS | `ReactLynx::diff::eJ [slice id: 35980]` | 1,400.508ms | 背景 diff 事件；压缩名本身不指定业务组件 |
| Lynx_JS | `(anonymous) [slice id: 35918]` | 1,413.048ms | `jsprofile`，背景文件0基行64、列141568，映射到 `iconCatalog.ts:8:247` |

通过只读构建观察插件，在清理中间文件前保存了 AZ 的背景 JS / source map。重建 Bundle 与冻结 AZ 均为 SHA-256 `2c1dc1c86e8a0e2e667d40387c54d93a8eac7dbb8030a7b33f1d8142c64067a6`，可用映射位于设备 `captured-debug-BA/lynx/.lynx/app/background.ff89a72b.js.map`，身份见同目录上级的 `identity.json`。目录名 BA 只表示采集批次，实际产物身份仍是 AZ。

该目录中的固定名称 `main-thread.js` / `.map` 已被后续重建覆盖，不能用于 AZ；上述含内容hash的背景文件仍保留并准确匹配。后续产物使用独立捕获目录，身份以实际Bundle摘要为准。

上述背景采样位置能确定启动时执行过图标目录分类；但其跨度覆盖后续 diff，不能把全部1,413ms当成 `filter` 自身独占 CPU 时间，更不能由此直接宣称图标目录是全部卡顿根因。父子采样和普通 trace 事件不能相加；开启与未开启函数采样的运行也不能直接计算性能提升百分比。主线程位置需要同次构建的 `debug-info.json` 加 source map；当前没有该文件，保留未映射状态。

查询保存到设备 `round3-2026-12-01/az-toast-0097-{long-tasks,startup-descendants,functions,profile-args,profile-categories}.json`。

## Sticky 滚动同步修改，等待同包真机复测

普通0067段包含485次 `ReactLynx::diff::StickyFrame [slice id: 25002]` 同名事件；该ID是65.598ms的代表事件，485是全段同名计数。源码显示原Demo在每次 `bindscroll` 更新页面级 `scrollTop` 状态，再把该状态传给五个 Sticky；这会让整个示例树参与 diff，而控制器消费 `scrollTop` 的目的只是请求重新测量。

本次新增 `StickyRef.refresh()`，`Sticky` 和 `StickyRoot` 使用同一 ref 契约；Demo 直接在 `bindscroll` 请求五个实例刷新，去掉逐帧的页面状态。方法进入既有16ms合并队列，保留观察器、单个在途测量、容器末尾约束、动态内容与卸载取消；没有通过降低测量频率改变交互。定向7项测试通过，新增测试覆盖200次连续请求合并、无需重渲染滚动宿主、保持子状态和卸载后不测量。

这是已定位并完成源码修复的一处重复渲染来源；修复后的真机往返滚动、动态插入、底部边界和 Trace 仍需由下一冻结包验收。尚未宣布 Sticky 性能通过。旧段的 `thread_state` 表虽存在，但目标引擎线程窗口未返回状态记录；不能把未覆盖的 patch 时间归为CPU执行、GC或调度等待。

## 断线、遗留录制回收与新目录

`2026-12-01T02-31-11-240Z` 的1–116段有效结束，第117段因ADB设备消失而结束失败，manifest保持失败状态。设备重连后报 `Tracing already started`，说明本地录制器退出时设备端还在录制；通过官方 end / read-data 将遗留流另存为 `recovered-2026-12-01T03-41-57.716Z/recovered.pftrace`，没有覆盖第117段。

恢复文件5,796,198字节，SHA-256 `a6dc6ab518981e29ef0f88a13d1b22c114f674ad20af5ca24fbf79bd5d1df120`；结束响应报告 `dataLossOccurred=false`，离线解析成功，含48,003条 `jsprofile` 函数事件。该数据可用于补充分析，但不能由此把原失败段或断线时段改写为连续完整通过。

用户已启动新目录 `2026-12-01T03-42-01-095Z`，起始参考Bundle为冻结AZ，配置仍为QuickJS / interval1000。录制状态及有效段数以新manifest为准；后续冻结包和动作按摘要、时间对应。在线DevTool受当前执行环境的网络守卫限制，代理继续使用ADB和离线查询，不移除守卫。


## Sticky BB 完整边界复测失败与 BC 几何诊断

BB Bundle 为3,993,273字节，SHA-256 `4504e50ce867bed825356991998cec6d7983f89aa45edb12e73808a6ef86b061`，保留 BA 的 `StickyRef.refresh()` 优化。真机04:23:39–04:24:23执行到底再返回，内容只返回约24px，基本用法与容器按钮重叠在导航栏下；慢速回滑仍不能回顶。这是功能失败，之前局部 AS 往返、H5定向测试及系统 gfxinfo 都不能替代该原生结论。本轮系统共1,782帧、Janky8、P9512ms、P9915ms、deadline missed0，也不能据此宣布 Sticky 通过。

临时 BC 仅增加几何日志。最初一次发生在HTTP服务退出后的加载错误页，无组件日志，不作为组件证据。服务恢复、真正加载诊断页后取得 `round3-2026-12-01/sticky-bc-native-log.txt`：`ui-sticky-2` 的 anchor top始终约-70.333px，容器bottom始终约49.667px、height120px；内容高度却在40px和1px之间循环。40px时放置为absolute/top80px，1px时变为fixed/top44px，再恢复40px，持续循环。该数据明确揭示绝对定位内容的auto高度压缩与测量状态反馈；不是单纯遗漏滚动通知。

最小修复将非relative `StickyContainer` 高度锁定为已测量尺寸，relative仍保留auto；占位Frame原有同尺寸约束保持。新增第8项定向测试模拟该40/1反馈、重复布局回调、固定到边界后的64px真实内容变更、回到fixed及relative与子状态保留，8项通过，Demo类型检查通过。测试不能模拟真实原生布局，最终结论以修复包原生回归为准。


### BD 原生完整边界往返已恢复，性能Trace仍待补录

BD Bundle 为3,993,350字节，SHA-256 `4fd98e4fb9b562a8699c047873f377fb50c959d0f1a2951c54089195268410cd`。04:35:24.887–04:35:41.516Z在同一详情完成下4次、上4次，再上1次返回完整初始位置；已不再出现BB容器边界锁住/按钮高度循环。`round3-2026-12-01/sticky-bd-{top,down,up,full-return}.png`中初始body与完整返回body一致；系统状态栏遮住header，因此这些截图不直接升格为视觉golden。

该动作窗口系统gfxinfo共86帧、Janky0、P9513ms、P9916ms、deadline missed0；追加一次回顶后重新reset并静止2.5秒为0帧，说明此窗口没有继续绘制，不能推算0帧窗口的FPS或分位数。原始结果见 `sticky-bd-gfxinfo.txt`、`sticky-bd-idle.txt`。这关闭了本次已复现的原生高度反馈与完整边界回顶缺陷；没有关闭旧Trace中102ms patch及65ms StickyFrame diff长任务，也未覆盖所有动态resize原生场景。

截至本次离线核对，本地最新录制仍为 `2026-12-01T03-42-01-095Z`，仅1–38段有效，最后有效段结束04:01:52.756Z，第39段结束失败；BD尚无可用Trace。后续需普通终端恢复自动回收录制器，在记录准确Bundle摘要后重录同包的完整边界与动态内容动作。


## 离线性能复核：可归因范围与下一批最小动作

离线重新查询带QuickJS采样的第0014、0022、0023、0028段，结果保存为 `round3-2026-12-01/quickjs-00xx-long-functions.json`。0023段SHA-256为 `a361cf24edb4dc1693ec9032f77060ee1ae58afe41983e582a45b7cdd211b16f`；背景 `e6 [slice id:16703]`214.735ms，原始位置为0基 `file://view326/.lynx/app/background.14cc582b.js:2:20136`，同位置另有 `e6 [slice id:10878]`194.674ms。现场未保留该hash的source map，不能借用AZ的background.ff89a72b映射，也不能仅按压缩函数名推断某个业务Hook。0014与0028是不同实例的加载窗口，含函数采样额外开销，未与普通启动值作百分比对比。

| 待闭环项 | 已有明确证据 | 可推进的候选及必要验证 |
| --- | --- | --- |
| CountTo | 普通0001段 `ReactLynx::diff::CountToAffix [slice id:83484]`同名1,970次，最大0.953ms；`CountToFrame [slice id:83480]`同名1,046次。代表ID是首个同名事件，不一定是最大事件；全段含多个实例 | 目前prefix/suffix的文本、class稳定，但每tick重新构造affix JSX。可在局部保留这些元素引用或使用局部memo，优先减少稳定affix重复diff；该部分单次耗时较小，不能宣称它解释全部长任务。必须保持函数children每tick收到实际value、暂停/结束/重置语义，补同包9实例窗口对照；共享时钟不能视为native合批 |
| Input | 旧0047 `Choreographer#doFrame [slice id:3900]`31.58ms、`traversal [slice id:3904]`31.34ms，含窗口系统事务；同段Lynx引擎/JS没有超过16ms任务 | 先在实际Flutter profile/release关联键盘窗口resize与UI绘制，不能用该样本要求Input降频或删校验。Explorer窗口调用不等同于组件状态开销 |
| Dialog输入 | 已有真实中文组合输入功能动作与截图；没有BD同包输入性能段 | 沿Input宿主窗口路径复测，分别记录打开、聚焦、组合输入、确认，不把输入成功当作无卡顿 |
| Swiper | 旧I/0120 patch最大15.71ms、SwiperFrame diff最大20.57ms，另有 `Background young concurrent copying GC [slice id:319166]`38.71ms；已实施离屏暂停与稳定原生滑块层 | 保持现有修复，补同包卡片/双滑块往返并区分autoplay窗口、JS调度与GC；当前没有足够源码归因支持再次重写动画或降低拖动帧率 |
| RichText | 普通AS/0097 `ReactLynx::diff::_$ [slice id:11400]`201.754ms；同次map缺失。当前Demo的长文onLoad会更新页面headings状态 | 记录同包长文展开、图片完成、headings写入和目录点击各自时点；若证实headings写入带动整篇重复diff，再将目录状态隔离为局部子树。当前只是源码候选，不能把201ms直接归因到该回调 |
| Tour | AH/0320 `ReactLynx::patch [slice id:2174]`77.215ms、`ReactLynx::diff::Fy [slice id:38546]`67.892ms；压缩名无准确map | 下一包使用已保存BD级debugInfo/map的同次构建录制四步next/prev/skip，并沿长任务后代定位；旧链细分不足，当前不盲目memo整个浮层 |

这些是保持已知交互语义的最小验证动作。BD已有准确debug-info与主/背景source map，但尚没有同包Trace；映射文件存在本身不意味着性能已经验收。未因本次离线审查修改组件生产源码。

## 包检查的离线codec告警：暂不推导为真机样式错误

`artifacts/ui-package-check-BD.json`记录隔离消费方检查exit0，613个文件、独立安装、类型、ReactLynx构建和自动样式入口均通过。检查中的 `decode_wasm`产生多条 `str format is invalid:0`与一次130102 `does not support such time func implementation0`；这是target4.0、codec SDK4.3的离线解码输出，没有与真机原生控制台建立同源关联。

复核现有最小CSS codec样本，并补充十个隔离样本，没有重跑全量包检查或改生产CSS。明确可复现的是：合法 `steps(12,end)` 在固定 `@lynx-js/tasm@0.0.53` 解码时报告同类130102/implementation6，而CSS兼容数据明确该语法在Android Lynx4.0可用；此外输入 `transition-timing-function:ease` 的解码文本显示ease-in-out，说明解码后的可读CSS并非可靠的逐字还原。普通linear、动画名/时长/次数、transition时长等样本没有复现implementation0；该0值的具体声明来源尚未可靠定位，不能把它写成已证实误报或已修复缺陷。

诊断样本位于 `/tmp/daisu-tasm-css-matrix/`，基线、steps警告与ease还原差异的最小输入/输出及摘要已另存 `round3-2026-12-01/codec-css-diagnostic/`。处理原则是保留警告与限制，不据此删除steps动画、改动easing、升级Lynx目标或宣布原生不支持；如同一声明在真机产生一致错误，再以最小原生对照确定修复。


## BE 集中回归记录（与真机性能分开）

TagEditor原生maxlength转换与Switch初次effect异步竞态修复后的BE源码已完成一次集中回归：完整Rstest113文件、426测试全部通过，无跳过；运行时/CSS/架构三文件15项全部通过；Demo `tsc --noEmit`通过。结果、命令、BE Bundle身份、Tag/Switch源码及现有dist输入摘要保存为 `artifacts/core-regression-BE.json`，三份原始输出保存在同名前缀log。

为避免脚本隐式重复构建，直接运行Rstest、指定Node测试文件和Demo typecheck，使用既有dist，没有运行 `npm test` 的pretest、`test:types`的前置ui:build或改写共享构建产物。字体缩放/折叠屏任务所属 `scripts/environment.test.mjs` 未纳入这次15项Node批次。此前组合命令的环境/子进程限制与本次成功的独立命令分开保留，不改写旧失败，也不把这些离线通过等同于真机Trace长任务关闭。


## BF CSS修复后的受影响门禁

BF相对BE的组件生产改动仅为TextField镜像层Linear列布局与防收缩CSS，已使用完成构建的既有dist复核：runtime/CSS/架构15项全部通过，独立UI包检查exit0（613文件、隔离安装、类型、ReactLynx与Web构建、自动CSS）；426项JS和Demo类型复用BE已通过结果，没有重复全量测试或重建共享Demo产物。包检查仍保留上文的离线codec告警，不将其改记为无警告通过。

已有BF dist通过 `npm pack --ignore-scripts` 打包，避免prepack重复构建。初次默认npm缓存因只读EROFS退出226，原失败保存在 `artifacts/core-regression-BF-pack-default-cache-failed.log`；显式使用 `/tmp/daisu-ui-pack-cache` 后exit0。BF包保存在 `artifacts/packages-BF/daisu-ui-ui-0.2.0-dev.0.tgz`，391,515字节、613文件，SHA-256 `85ffbaec9fe2102ce44b158f8905dca3ecf564af7bfe3ceacccd66317a34224d`；归档中已确认修复后的Linear镜像CSS存在。没有变更版本或发布。

CLI快照只读 `sync --check` 退出1，报告源码/文档与知识快照不一致（extract第623行），原始日志保存在 `artifacts/core-regression-BF-cli-snapshot.log`。该失败已交文档/CLI同步Agent进行必要生成和独立复查；本性能Agent未写CLI快照/版本，也未把待同步状态改记通过。BF结果、输入摘要与包完整性见 `artifacts/core-regression-BF.json`、`core-regression-BF-pack.json`，后续同步结果由负责Agent另附。


## PickerView BG → BH：已验证局部状态隔离

同一设备、同一QuickJS/interval1000配置下，BG第0007段覆盖05:51:19–05:51:23的即时轮与多列学校手势，BH第0052段覆盖06:14:46–06:14:51的相同两项。0052段SHA-256为 `193e4791e1b9c277b54b974bd4202cc40ee9c3f3ad2321603e6888c35a5d5aa4`；用 `clock_snapshot.REALTIME` 将动作窗口严格换算到trace时钟。后半段路由/Collapse的 `ReactLynx::diff::M0 [slice id:16428]`931.995ms不在Picker动作窗口，未纳入此次比较。

| 观测 | BG | BH | 结论 |
| --- | --- | --- | --- |
| 每次动作参与diff的PickerViewFrame | 6、6（代表 `PickerViewFrame [slice id:7564]`、`PickerViewFrame [slice id:12916]`） | 1、1（`PickerViewFrame [slice id:4347]`、`PickerViewFrame [slice id:8966]`） | 未操作的其余五面板不再随当前轮子diff |
| 每次动作参与diff的ExampleBlock | 6、6 | 1、1 | 结果文案与轮子状态均局限在对应面板 |
| 对应状态拥有者diff | `ReactLynx::diff::Cb [slice id:7507]`57.240ms；`Cb [slice id:12877]`45.131ms | `ReactLynx::diff::Cg [slice id:4255]`13.847ms；`Cg [slice id:8935]`9.476ms | Cb为旧整页，Cg为新PickerViewPanel；不是同一组件的逐字调用栈比较，不计算百分比 |
| BH窗原生patch | — | `ReactLynx::patch [slice id:9123]`7.727ms最大 | 仅限这两个手势窗口 |
| BH窗引擎提交 | — | `TemplateAssembler::CallLepusMethod [slice id:9108]`8.013ms最大 | 与patch为祖先/后代，不相加 |

BH Bundle SHA-256为 `20950728190d9be2a63437aed33ce7bf3f6fe23bbd0f5fec17e9549514b5dd16`；实际Trace引用background.1d74bf20.js。该背景JS完整字节精确嵌入冻结BH Bundle，并使用同hash捕获的map将Cg映射到 `picker-view.tsx:16`；没有借用BG映射。录制器manifest中的BG是启动时参考包，不能用它覆盖后续Trace实际加载的BH身份。原始查询、时钟换算、摘要与身份核对保存为 `artifacts/native-acceptance/android-pct-al10/trace-restored-054747/picker-bg-bh-comparison.json` 及同目录各查询。

这关闭了两项手势中已定位的整页重复diff缺陷。系统窗口74帧、Janky0、P9914ms与功能截图作为独立证据保留；单轮QuickJS采样时长不代表正常帧率，不输出稳定收益百分比。没有对齐的FCP/FMP或pipeline指标，Wait for Update比较跳过。CountTo、Input、Dialog、Swiper、RichText、Tour仍需各自最小动作与准确产物Trace，不由这项结论代替。


## 最新BM交互窗口与真实未关闭项

恢复目录 `2026-12-01T07-17-39-209Z` 已取得完整交互段，采样配置QuickJS/interval1000。此前06:48:46–07:17的断窗保持缺失，不能用旧gfx截图补为Trace。新段关联均使用REALTIME时钟换算与实际加载BM（background.7272acc7.js），录制manifest里的BG只是启动参考。各段摘要与窗口保存在 `artifacts/performance-six-items-latest.json`。

| 性能项 | 新窗口 / 段 | 结果与边界 |
| --- | --- | --- |
| CountTo | 07:21:48–07:22:12，0008/0009 | `TemplateAssembler::CallLepusMethod [slice id:66984]`43.077ms及其 `ReactLynx::patch [slice id:67003]`42.145ms仍存在。首屏 `LynxEngine::LoadTemplate [slice id:13045]`5167.662ms包含函数采样开销，不作为正常启动基线。两段之间3.222秒gap保留；性能未关闭 |
| Input / textarea | 07:23:42–47，0012；07:24:25–31，0013 | Input长任务查询未返回超过阈值的Lynx引擎/JS条目，但宿主 `Background young concurrent copying GC [slice id:1786]`147.059ms与UI `Choreographer#doFrame [slice id:1639]`21.141ms存在。textarea UI `Choreographer#doFrame [slice id:196594]`23.661ms包含DevTool `DumpUITreeLayout [slice id:196651]`17.920ms。说明旧大范围伪类刷新未在该窗重现，不能把IME/GC/调试绘制都归给组件；整体键盘流畅性仍需宿主profile/release隔离验证 |
| Dialog | 07:25:33–41，0015 | 整页 `ReactLynx::diff::L_ [slice id:264452]`245.440ms，准确映射DialogExample；owner内54次公开Button diff，其中源码静态入口52个、当前Dialog操作2个。已完成最小Demo修复：稳定open回调、缓存静态样例JSX，保留动态Dialog/评分/结果；原生修复后验证待完成 |
| Swiper | 07:30:57–07:31:15，0025 | `ReactLynx::diff::SwiperFrame [slice id:545262]`132.689ms，后代 `SwiperNative [slice id:545404]`123.207ms；动作包括12横手势、离屏滚动和可见面板autoplay。没有证据把inclusive时间全部归为某个Hook，保留未关闭，不盲改动画 |
| RichText | 没有当前包新长文性能窗 | 旧AS长文diff201.754ms仍未可靠映射；不能借新map解释旧压缩名。需准确包的展开/目录跳转/收起窗口 |
| Tour | 没有当前包新四步性能窗 | 旧AH patch77.215ms与diff67.892ms仍未可靠映射；需当前包四步next及prev/skip窗口 |

这些不是“六项全部通过”。PickerView不再让其它五面板随每次手势diff的特定缺陷已由BH同动作证实关闭；控制器初次effect竞态已由定向单测证实修复。与它们不同，上表保留真实采样限制、已定位待复验改动与未录到的场景。

### Dialog整页按钮重复diff：已修源码，待原生复验

0015中 `ReactLynx::diff::L_ [slice id:264452]`准确映射到 `dialog.tsx:37`。其54次 `ReactLynx::diff::aJ [slice id:264549]`同名事件对应公开Button，包含52个静态样例与2个活动Dialog操作；统计不能把全部54个都当作应跳过的节点。`ReactLynx::patch [slice id:270570]`1111.717ms的后代 `setAttribute [slice id:270863]`876.531ms，经同次BM debug-info/map映射到框架snapshot的values更新循环；该后代内还记录369次事件添加、164次worklet handler更新、41次属性设置。不能把876ms全当作原生布局或独占CPU。

源码显示 `useDialog.show/settle`与父层current/result/rating更新会重建静态按钮组和inline回调。Demo现将open固定依赖稳定的dialog.show，并只在语言函数或open变化时重建样例组。Dialog库与共享dist未改；定向Dialog10项、Demo类型、技能扫描及差异检查通过。此检查保留行为与类型，不替代原生减少diff验证；证据见 `artifacts/dialog-example-isolation.json`。

### 图标清空：已证实目录重建延迟，BO待原生验证

BM第0005段07:20:18.794的 `ReactLynx::diff::W0 [slice id:11437]`539.172ms映射到IconExample；同flow1965093在07:20:19.358进入 `ReactLynx::patch [slice id:22387]`1362.069ms，至约07:20:20.720结束。该更新实际包含305个IconTile、306个IconFrame，以及原生阶段17,225次样式设置、2,953次创建/更新准备；因此0.5秒快照不能证明BTS状态没有收到清空。21.320–23.387有2.067秒段间gap，落在此间的第二次clear不由该Trace确认。

主线程BO已按List逐行懒渲染改目录，当前环境服务/临时CLI缓存失效，尚无原生修复后窗口；不能把源码或H5通过写成原生通过。临时SQL查询JSON在/tmp清理中丢失，但原始pftrace、冻结BM包/准确map与已记录工具输出仍保留；本段为此前查询观察的整理，不冒充新执行的查询JSON。

### BP 图标原生节点规模已降低，BTS 全目录重建仍待关闭

持久离线工具 `artifacts/devtools/lynx-cli/node_modules/agent-lynx/dist/index.mjs` 已恢复；本节查询输出直接保存在工作区。录制 `2026-12-01T08-32-19-573Z` 使用 QuickJS/interval1000，参考冻结 BP Bundle 为4,038,012字节、SHA-256 `90353d495e0aa0c9eed213bb807a69d2c88f2d42b9927a7ab02e0d0a8045ecf1`，实际图标实例为465。BP捕获目录仅保留Bundle/identity/media，没有同次背景map，因此此处只使用可读组件名与原生事件，不解释BP压缩函数名。

| 场景与同一更新链 | BTS diff | 原生 patch | 精确子树计数 |
| --- | --- | --- | --- |
| BP搜索bold后清空，tap08:34:53.769Z，第0005段 | `ReactLynx::diff::Ic [slice id:7066]`882.897ms，08:34:54.161开始 | `ReactLynx::patch [slice id:20247]`1183.237ms，08:34:55.072开始；与diff同flow1993942 | diff306个IconFrame/306个IconSvg；patch82次PrepareForCreateOrUpdate、169次SetStyleInternal |
| BP空结果后清空，tap08:38:10.686Z，第0012段 | `ReactLynx::diff::Ic [slice id:952]`912.451ms，08:38:11.244开始 | `ReactLynx::patch [slice id:15002]`1151.412ms，08:38:12.216开始；与diff同flow1994414 | diff306个IconFrame/306个IconSvg；patch83次PrepareForCreateOrUpdate、171次SetStyleInternal |
| 旧BM搜索后清空，第0005段，用于节点规模参照 | `ReactLynx::diff::W0 [slice id:11437]`中306个IconFrame | `ReactLynx::patch [slice id:22387]` | 同一patch子树2,953次PrepareForCreateOrUpdate、17,225次SetStyleInternal |

以上统一按单个主diff/patch的后代计数，没有拿整窗口总量与单patch比较。逐行List显著减少此处原生节点构建/样式调用，但两种清空仍会遍历完整BTS目录；不能把这项局部改善写成图标性能已通过。BP第一次清空的commit `ReactLynx::commit [slice id:20122]`25.172ms位于两阶段之间；第二次commit `ReactLynx::commit [slice id:14870]`53.461ms，至patch开始另有约6ms。原生patch与上层CallLepus为包含关系，不相加。两次tap至diff开始的时间只是人工操作标记与trace的对应，不在尚未逐事件追踪前全部归给事件分发。

BQ候选保持完整目录mounted、关键词恒空，搜索列表另建，两个listId唯一，以避免清空时重建306个图标。只读审查确认完整目录props/ref稳定；官方List要求显式可测高度，实际安装版本的scrollTo只是selectorQuery调用，不保证display:none恢复后自动重试。原生须复验搜索→清空、空结果→清空、滚动后搜索→清空，确认内容恢复、回顶与后续滚动，再用同包Trace确认完整目录不再重复diff；源码审查不能代替这些结果。搜索期间保留两棵BTS目录也有内存代价，不宣称零额外成本。

原始查询见 `artifacts/native-acceptance/android-pct-al10/trace-resumed083219/icon-BP-0005-{timeline,matched-counts}.json`、`icon-BP-0012-{timeline,matched-counts}.json` 与 `icon-BM-0005-matched-counts.json`。第0012段474,883字节、SHA-256 `5851e1e4653d9882376e85b37c56f7315046e97ddb4015e87ed16473cb69c22b`，有效区间08:38:08.948–08:38:39.496Z。没有对齐的FCP/FMP指标，Wait for Update与启动指标比较跳过；QuickJS开销及单次不同搜索输入不支持正常FPS或耗时改善百分比。

### BQ 三种图标清空场景：完整目录重复构建已消除

BQ冻结包4,039,050字节，SHA-256 `254a12a43275cef03da96f8050d96cbd67209f6e241d60642d6d29a502906a71`。原生三场景均已由设备操作者截图确认完整目录恢复，第三项确认从底部搜索后清空回到首分类；Trace实例469与旧BP分开分析。

| 场景 / UTC tap / trace段 | 清空主diff | 同flow原生patch | 单个主diff / patch后代计数 |
| --- | --- | --- | --- |
| bold→清空，09:01:51.674Z，0056 | `ReactLynx::diff::Id [slice id: 21161]`4.577ms | `ReactLynx::patch [slice id: 21348]`22.957ms，flow2003587 | 1个IconFrame/1个IconSvg；2次Prepare/8次SetStyle |
| 无结果→清空，09:03:26.282Z，0059 | `ReactLynx::diff::Id [slice id: 2252]`16.672ms | `ReactLynx::patch [slice id: 2499]`10.776ms，flow2003800 | 1个IconFrame/1个IconSvg；2次Prepare/8次SetStyle |
| 完整目录滚到底→搜索bold→清空，09:04:08.584Z，0060 | `ReactLynx::diff::Id [slice id: 4397]`12.905ms | `ReactLynx::patch [slice id: 4822]`26.061ms，flow2004593 | 1个IconFrame/1个IconSvg；2次Prepare/8次SetStyle |

计数现在统一为主更新子树；0056全窗口另有输入框更新，合计2个IconFrame，不能把该总量误记为同一个主diff。旧BP三百余图标目录重建已在这三项真实动作中消失，结合内容恢复与回顶，关闭这一具体缺陷。没有把22–26ms采样patch判为新的确定生产缺陷，也没有声称零长任务、零掉帧或内存已验收。原始查询为 `trace-resumed083219/icon-BQ-0056/0059/0060-{timeline,matched-counts}.json`。

本轮除QuickJS/interval1000函数采样外，设备操作者还说明08:16左右开启DOM tree检查，随后连接协议限制使其无法关闭，原生日志含大量DOM.attributeModified。记录中的DevTool节点变更、截图与完整profile会增加执行和绘制开销；同条件节点规模变化可作证，单条inclusive耗时不能直接当作正常生产时长，不据此猜测修改组件或宣布生产无掉帧。

### BP RichText 展开与 Tour 基础四步：本轮真实动作已复验

RichText实例467的有效窗口为08:53:51.313–08:53:59.204Z，第0041段；导航到下一实例468发生于08:53:59.898，未混入本页性能结论。截图 `rich-expanded.png`在往返后展示上半页，本身不证明下方长文；同次 `ReactLynx::patch [slice id: 8989]`264.960ms后代明确包含demo-rich-long、demo-rich-directory与「THE FULL STORY / 完整手记」、六章标题/正文、「收起手记」等真实文本，证实该次展开已到原生树。对应 `ReactLynx::diff::TV [slice id: 1953]`250.562ms；有效窗口一共2次该owner更新、27个RichTextFrame，符合展开与后续heading写入的两次有限更新，未见持续更新洪峰。没有BP对应map，不将TV的压缩名借旧包映射。

该样本可接受为“长文展开后四下四上滚动”已复验，系统209帧/2Janky/P9913ms与上述profile边界共同保留；目录点击及收起未在此窗口执行，不能由它们推导通过。此前加载白屏期间08:50:14–19的手势与底部边缘0帧窗口无效，仍排除。证据为 `rich-BP-0041-{long,owner-counts,window-467,long-content-evidence}.json`。

Tour实际background.85a29932、实例468覆盖0042/43/45/46，开始、step2、step3/4及完成已由设备截图/「引导完成」Toast确认。每次步骤动作的主要 `ReactLynx::diff::Rw [slice id: 8729]`60.165ms、`Rw [slice id: 3341]`57.840ms、`Rw [slice id: 5318]`57.949ms、`Rw [slice id: 21352]`44.554ms各出现一次，未见连续owner洪峰；末窗含最后步骤与完成两次有限状态变化。主patch最大值分别为 `ReactLynx::patch [slice id: 10504]`109.430ms、`patch [slice id: 4929]`116.784ms、`patch [slice id: 6924]`124.209ms、`patch [slice id: 18680]`163.279ms，保留QuickJS/DOM检查影响，不将这些值全部归为组件独占CPU或直接判为生产缺陷。

Tour基础四步在本轮实际设备已完成，系统121帧/3Janky/P9929ms含等待，不作为稳定FPS。其它样式变体、prev与skip未在此轮复演。查询为 `tour-BP-0042/0043/0045/0046-{long,window-468}.json`；同次map缺失，不把旧AH压缩名与本次Rw作同函数收益比较。

### BR 签名预览期间持续原生绘制：已排除BTS更新循环，归因未完成

09:08:54–09:10:06Z已由设备操作者确认实际绘笔、一次完成后导出预览、关闭、清空及空提交Toast，工具栏也未再压住预览。系统3,777帧/567Janky/P9919ms包含较长预览停留与截图等待，不能当作单笔操作掉帧率。

第0070段09:09:11.589–09:09:42.367Z有1,730次draw/traversal、1,701次RenderThread DrawFrame，但0次ReactLynx::patch与0次Signature组件diff；相邻0069/0071动作段分别只有13/4次SignatureFrame diff。这排除了该静止段由Signature的BTS状态反馈循环触发绘制的说法；仍不能仅凭此区分原生预览、宿主/玻璃效果或工具侧开销。`Background young concurrent copying GC [slice id: 35880]`183.659ms也在0070内，不能把其inclusive区间全计为JS暂停。

保留后续最小隔离：同页预览显示与关闭后各取静止短窗，核对是否仍持续绘制；如持续且可定位再修实际源头。未据本次图形统计猜测改写Signature状态或降低绘笔采样。离线证据为 `signature-BR-0069/0070/0071-activity.json`。

### BR Dialog：52个静态入口重复diff已实机关闭

有效Prompt窗口09:13:50–09:14:01Z已由设备操作者确认打开、输入BRPrompt42、收起IME、单次确认，Dialog消失并显示实际输入回执。Trace第0078段实际background.8141a5f2、实例471；直接在同次捕获BR Bundle中核对函数LH包含memoized样例组，a$为公开Button实现，没有借其它包map解释名称。

| DialogExample主owner | 时长 | 主owner后代公开Button | 活动DialogAction |
| --- | --- | --- | --- |
| `ReactLynx::diff::LH [slice id: 5148]` | 19.871ms | 0 | 0 |
| `ReactLynx::diff::LH [slice id: 24773]` | 32.781ms | 2 | 2 |
| `ReactLynx::diff::LH [slice id: 26200]` | 15.473ms | 2 | 2 |

旧BM一次整页更新54个Button（52静态入口+2活动按钮）的具体重复diff缺陷已消除，活动按钮仍参与必要更新。0078窗 `TemplateAssembler::CallLepusMethod [slice id: 25990]`最大49.479ms、对应patch最大48.950ms；0079窗口未返回超过引擎16ms/JS30ms阈值的事件。QuickJS/DOM工具开销仍存在，不把该有限采样值猜成新生产缺陷，也不宣布无掉帧。

系统109帧/2Janky/P9934ms含原生IME与完整Trace。0078结束09:13:59.176至0079开始09:14:00.677之间1.501秒gap明确保留，不能称全窗Trace连续；最终输入回执由实际截图独立建立。证据为 `dialog-BR-0078-static-isolation.json`、对应long/counts与0079查询。该轮ASCII不覆盖中文组合输入，Explorer不代替Flutter profile/release。

### BR CountTo：手动状态语义与本轮可见流畅性已复验

09:18:34–09:18:43Z在就绪后仅操作手动start、pause、resume、reset，暂停值8278.437与重置1000由设备操作者确认。系统172帧、Janky0、P9913ms，初始自动动画不在此窗。第0087段、实例472中176次CountToFrame对应176次CountToValue与352次Affix，符合单个活动值的两侧affix更新；未发现其它面板随每tick重复更新的证据。

带完整采样/DOM检查的 `ReactLynx::patch [slice id: 69696]`最大52.657ms，上层 `TemplateAssembler::CallLepusMethod [slice id: 69675]`54.216ms，说明旧“约43ms采样patch”级别的观测并未在新样本绝对消失；不能写成0长任务。该条与本轮0Janky系统样本并存，缺乏组件异常重复计算/事件洪峰的源码归因，不据单条inclusive数值继续猜改组件或无限挂为确定生产缺陷。另有宿主并发GC `Background young concurrent copying GC [slice id: 47014]`166.901ms，不全等于UI或JS暂停。

因此本轮手动场景已复验，正常低开销/Flutter宿主边界另记，不输出稳定FPS或性能收益百分比。原始查询为 `countto-BR-0087-{long,counts}.json`。六项最新判断已更新 `artifacts/performance-six-items-latest.json`；早先BM表为历史观察，不能覆盖本节已完成的具体复验与缺陷闭环。

## 最终低开销复核：六组本轮样本完成，平台成本单独保留

正常Trace目录为 `2026-12-01T09-25-37-584Z`，BR Bundle SHA-256 `79661eafa26f206cf75632951023450e241e0a35d3c4d823bcc131507706b6d8`。manifest明确JS函数采样关闭，启动检查另由主线程确认DOM tree检查关闭；原生Trace/系统帧统计仍启用，不能称零调试开销。没有重采已完成的CountTo、Dialog、RichText、Tour，沿用各自真实动作及上述边界；本轮低开销补齐Swiper、Input/textarea与签名静止对照。

| 复核项 | 有效结果 | 必须保留的边界 |
| --- | --- | --- |
| Swiper卡片 | 操作者确认6手势；09:28:58–09:29:19.4查询中37次SwiperFrame diff最大17.407ms，37次patch最大13.072ms，0次SwiperNative/SwiperItemPart diff；旧132ms内容diff未复现 | shell进程143中断导致精确操作结束/gfx丢失，未写为完整12手势独占窗口；09:29:19.544路由更新与下一页加载排除 |
| Swiper双滑块 | 09:37:03–09有6真实横手势；Trace可覆盖03.433–09，0次SwiperFrame/SwiperNative diff、0次ReactLynx patch，15次CallLepus最大4.717ms | 前0.433秒落段间gap；系统604帧/41Janky/P9920ms还含前26秒自动播放/等待，不能当6手势独占FPS；静态截图不等于逐帧视频证明无闪白 |
| Input | 09:30:50–09:31:16真实输入LowAudit42、收起/重开IME、10次删除清空；覆盖段未返回引擎>16ms或JS>30ms事件 | 系统140帧/8Janky/P9961ms，IME/窗口仍有成本；09:31:07.609–08.763有1.154秒Tracegap，不宣布完整无卡顿 |
| Textarea | 约09:32:08–13真实输入TextareaAudit42、15次删除清空、收起IME；近似查询窗07–15未返回引擎>16ms或JS>30ms事件 | 工具起止UTC截断，只作近似定位；系统154帧/3Janky/P9944ms保留，段间gap1.042秒，不计算精确输入延迟 |
| 签名预览静止 | 无截图/输入的09:34:26–31，300次UI draw与300次RenderThread DrawFrame，0次patch/Signature diff；独立gfx306帧/278Janky/P9923ms | 这是可见Android实时模糊/原生预览成本，不是BTS循环；未做普通关闭按钮的唯一变量对照，不把全部成本唯一归到某个原生实现 |
| 签名关闭后静止 | 关闭并settle2秒后，无截图/输入的09:34:51–56，独立gfx0帧；Trace可覆盖部分均0draw/0RenderThread DrawFrame/0patch | Trace09:34:51.826–53.535有1.709秒gap，完整5秒0帧由gfx独立建立；0帧窗口的FPS/百分位无意义，不引用 |

Input长UI帧 `Choreographer#doFrame [slice id: 2814]`21.014ms的traversal含 `transact[android.view.IWindowSession:4] [slice id: 2883]`6.826ms；Textarea近似窗有 `Choreographer#doFrame [slice id: 5483]`17.790ms、GPU completion等待 [slice id: 5872]18.844ms与HWC release等待 [slice id: 5861]24.169ms，不能归为组件状态或伪类洪峰。双滑块另有 `TouchEventHandler::TriggerFiberElementWorklet [slice id: 17060]`45.645ms，后代仅短ref操作，函数采样关闭后没有足够业务栈细分；以及宿主并发GC `Background concurrent copying GC [slice id: 35218]`137.589ms。保留这些原生worklet、宿主IME/GPU/GC边界，没有据inclusive值猜测改写组件。

官方blur-view资料与安装Lynx4.0类型明确Android enable-auto-blur默认true、随pre-draw自动刷新，glass-interactive则仅iOS；本轮预览显示持续draw、关闭后停止，与可见实时模糊的能力成本一致，排除了隐藏Popup仍持续绘制的生命周期泄漏。按用户要求继续默认Liquid Glass，未为压低帧统计替换普通按钮或改变视觉样式；该设备可见预览的真实278Janky仍如实保留，不能宣布完全无掉帧。

最终判断：CountTo、Input/textarea、Dialog、Swiper、RichText、Tour六组本轮明确动作样本均已复验；Dialog52静态入口、Icon306图标目录、PickerView其它五面板等已定位重复重建缺陷已各自用原生更新规模证据关闭。本次没有新增可明确归因且仍待修的组件库缺陷；宿主/平台能力成本与测试未穷举分别保留，不能写成全API、所有宿主、所有动画均通过或零掉帧。Explorer结果不替代Flutter profile/release、中文组合输入、全部样式/目录跳转等未覆盖动作。

定版结构化结论为 `artifacts/performance-six-items-latest.json`；低开销完整摘要与逐段SHA/SQL来源为 `artifacts/native-acceptance/android-pct-al10/trace-normal092537/summary.json`及同目录各查询。录制器继续运行，最后状态另以主线程最终读取的manifest为准，未为形成报告停止设备或录制。
