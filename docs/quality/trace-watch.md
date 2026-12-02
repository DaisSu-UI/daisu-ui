# 持续 Lynx Trace 采集

`scripts/lynx-trace-watch.mjs` 调用官方 `agent-lynx`，按段持续录制、下载和解析 Perfetto Trace。它是开发验收工具，不是 UI 的生产依赖，不会修改沙箱设置或自动安装、升级工具及宿主。

## 前提

- Android 使用支持 tracing 的 `local_test` 运行包；iOS 使用 Lynx Profile 运行包。安装了普通 Explorer 不等于具备该能力。
- 宿主开启 DevTool，`agent-lynx list-clients` 能发现目标进程，`list-sessions` 能发现实际页面。
- 运行终端可以访问本地 ADB / DebugRouter 网络。当前 Codex 会话报 `CODEX_SANDBOX_NETWORK_DISABLED` 时，脚本会保留失败证据并退出；这时还没有接通监听。

## 使用

在 UI 仓库的普通终端运行（`agent-lynx` 已在 PATH 时）：

```sh
node scripts/lynx-trace-watch.mjs --bundle apps/demo/dist/app.lynx.bundle
```

将 CLI 安装到仓库内独立的持久工具目录后，也可显式选择入口（不加入 UI 或 CLI 的生产依赖）：

```sh
node scripts/lynx-trace-watch.mjs \
  --agent-script artifacts/devtools/lynx-cli/node_modules/agent-lynx/dist/index.mjs \
  --bundle apps/demo/dist/app.lynx.bundle
```

安装命令为 `npm install --prefix artifacts/devtools/lynx-cli --save-exact --ignore-scripts --no-audit --no-fund agent-lynx@0.16.0`。恢复入口也会检查 PATH 和 `DAISU_LYNX_AGENT_SCRIPT` 显式路径；缺少 CLI 时先给出诊断，不会操作设备。多个客户端时必须加 `--client <实际 ID>`，脚本不会任意选择。默认每段 30 秒，持续录制至 Ctrl+C；`--segments 2` 可限制为两段，`--segment-seconds` 调整单段时间。

可选 `--reconnect` 在本录制器已经收到 start 成功、随后 end 阶段明确报设备 not found / offline 等断线错误时，等待**同一 client ID**重连，并先结束、下载、解析自身遗留的原生流，再继续下一段。默认不启用；初次连接失败、未知录制的 `Tracing already started`、网络守卫、配置错误、数据丢失和解析失败仍立即停止。开始下载后断线会停止，不复用可能已消费的 stream handle。

自动恢复将原段保留为 `valid=false` 并记录错误；回收数据另存为 `recovery-0001.pftrace`，在 manifest 的 `reconnect.recoveries` 中记录身份、发现间隔、dataLoss 和解析结果。宿主已结束录制时明确记为 `already-ended / dataNotRecovered`，下一段的未知间隔保持 null，不伪造结束时间。等待期间 Ctrl+C 会取消发现进程并退出；若仍无法结束设备端录制，manifest 保留 `pendingRecovery`，不能将其当作完整保存。

先启动录制，看到 `type=recording` 后再打开页面或操作组件。Ctrl+C 会结束当前段、下载并保存，然后退出；不要直接关闭终端或拔掉设备。若提示 restartRequired，先重启目标宿主并重新发现 client，再重启脚本；不重置或清除宿主数据。

## 本机一键恢复服务与录制

在本工作区的普通终端执行：

```sh
bash artifacts/native-acceptance/start-acceptance-services.sh
```

这个专用启动入口在工具缺失或版本/协议不兼容时安装上述固定版本到持久目录，核对本地三段 `transport:device:port` client 协议及 `trace --help`，再检查3102的冻结 Bundle 服务和3092的已构建 H5 Demo。仅启动明确缺失的服务；已有进程不停止、不替换，端口资源不符、权限或网络错误会直接报告。服务日志与PID记录保存在 `artifacts/native-acceptance/service-logs/`。

随后仅对指定 ADB serial 检查并补齐3102的 reverse，既有冲突映射不会覆盖，其它设备不会修改。恢复前先通过 `list-clients` 确认同一设备/端口，缺目标时有限等待并明确退出，不向未知设备发送 Trace 命令。已有本地录制器时不接管；明确没有活动 Trace 时启动新录制；有孤立 Trace 时先结束、下载并验证原始数据。未知错误、丢数、下载或解析失败会保留文件并停止。`DAISU_TRACE_BUNDLE` 可显式指定本次验收的冻结文件；启动前需核对它和实际页面一致。该入口不会构建项目、清除网络守卫或自动升级宿主，只有实际出现 `recording` 及后续有效数据段，才能确认录制已恢复。

## 不开启 JS 采样的对照录制

先在正在录制的终端按 Ctrl+C，等待最后一段下载保存并退出，再执行：

```sh
DAISU_TRACE_JS_PROFILE=off bash artifacts/native-acceptance/start-acceptance-services.sh
```

此模式省略 JS profile 的类型及采样间隔参数。确认实际 client 并保存可能遗留的 Trace 后，仅将 `enable_dom_tree` 设置为 off，再读取并确认 false；设置和复核响应保留在恢复目录，成功后才打印 `low-overhead-ready` 并启动。任何设置或复核失败均停止，不把“命令已发送”当作状态已关闭。省略该环境变量时保留既有 QuickJS/1000 配置；脚本不会停止其它录制器或切换其它全局开关。录制开销下降仍不等于组件性能已经通过。

## 定位 JS 长任务

已发现长任务但缺少具体函数采样时，在新一轮录制中显式开启 JS profile：

```sh
node scripts/lynx-trace-watch.mjs \
  --agent-script artifacts/devtools/lynx-cli/node_modules/agent-lynx/dist/index.mjs \
  --client android:46H0219123025760:8901 \
  --bundle apps/demo/dist/app.lynx.bundle \
  --js-profile-type quickjs --js-profile-interval 1000
```

该入口、client 和 QuickJS 类型适用于当前 Android Explorer；其它宿主须按实际引擎选择 `quickjs` / `v8`。间隔参数透传官方 CLI，未指定时使用其推荐值100；只有间隔、没有类型的配置会被拒绝。manifest 会记录该轮是否请求采样、类型与间隔，不把请求已发送当作宿主确实返回采样数据。

判定实际产出时，同时检查 `slice.category = 'jsprofile'` 的函数事件及其 `debug.url`、`debug.lineNumber`、`debug.columnNumber`。当前 Android Explorer 将 QuickJS 函数栈记录为这类事件；`cpu_profile_stack_sample` 表为空不能单独证明没有采样。2026-12-01 的实际样本和映射限制见 [Trace 分析增量](trace-analysis-2026-12-01.md)。采样事件的跨度是该录制模式下的归属线索，不直接当作函数独占 CPU 时间，也不累加父子事件计算耗时。

先在旧录制终端 Ctrl+C，等待当前段下载完成，再启动新命令；不要同时启动两个录制器争用同一进程。采样会增加运行开销，不能与普通 Trace 的帧耗时直接计算提升百分比。普通终端可以连接时，受限代理仍只做 ADB 操作与离线查询，不移除网络守卫。

## 输出和判定

每次运行建立独立的 `artifacts/trace-watch/<时间>/`：

- `manifest.json`：客户端信息、可选 Bundle 摘要、各段开始/结束时间、文件摘要、录制间隙和错误。
- `0001.pftrace`：原始录制数据；编号依次递增。
- `0001-events.json`：官方本地 Perfetto 解析结果与完整事件计数。
- start / end / download 响应、会话清单与错误原文。

只有下载非空、解析成功、存在 Lynx 相关事件且明确没有数据丢失的段才标记 valid。`valid` 只表示采集证据有效，**不表示性能通过**。测试脚本使用隔离的模拟 CLI 验证录制生命周期，模拟文件不作为真机证据。

这是分段持续录制：结束、下载、解析和开始下一段之间有间隙，manifest 明确记录，不宣称无间断采样。不主动强制 GC，不默认开启高开销的 JS profile 或堆快照。性能测试要记录录制开销，并与同设备、同构建模式下未开启 Trace 的样本比较。

录制工具或解析失败立即退出，不用空文件、命令启动成功、截图或 gfxinfo 统计替代有效的 Lynx Trace。后续使用 `lynx-trace-analysis` 的启动、卡顿、事件和内存指南分析真实文件；只有实际查询到的事件才引用 slice ID。

## 断线与构建变化

若出现 `Trace stream closed before Tracing.tracingComplete was received`，先查看 manifest 的 `status` 和失败段。此前已下载、通过解析的段仍可分析；未收到结束数据的段保留失败状态，不能补写成有效录制。确认设备、Explorer 和 DevTool 连接正常后，在原普通终端重新运行上面的命令，新运行使用新目录；不要覆盖旧文件或在网络限制下绕过检查。

ADB 断开也可能只终止本地录制器，设备端仍保持 tracing。重启时报 `Tracing already started` 时，先确认没有另一录制器仍在操作同一客户端；再用官方 `trace end --client <id>` 获取遗留流，并以 `trace read-data --client <id> --stream <handle> --output <新文件>` 保存。保留结束响应、数据丢失标记和解析结果后再启动新目录。不得删除旧文件或把中断期间标为无间隙监听。

manifest 的 Bundle 摘要是录制器启动时读取的参考值。录制期间若重新构建 Demo，必须记录各场景使用的新摘要和切换时间，或结束当前录制后以新 Bundle 启动新运行，不能把一整段混合版本数据当作同一个版本的性能基线。

2026-11-30 的实际分段、断线和性能发现见 [Android Trace 分析](./trace-analysis-2026-11-30.md)。
