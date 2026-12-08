# PagedList 0.3.17 Android 回归（2026-12-08）

0.3.17 最终在 App 保留 `refreshMode='native'`，使用自有 `backend='native'`；Web 默认 MTS，App 的 MTS 保留显式选择。本机同 500 行、同 20 次滑动中，自有原生刷新与兼容后端表现接近，真实下拉成功与失败回弹通过。移除App多余的主线程touch监听后，MTS两轮Janky降至3.13% / 3.32%，与同产物自有native的2.98% / 2.26%差距缩小；P95仍高3–4ms，保留目标设备验收边界，不宣称零回归。

## 环境与构建

- UI：`@daisu-ui/ui@0.3.17`；开始时源码基线 `75944a892f761db91d1bf3c911e9bd34c97d5f14` 加本次未提交 PagedList 改动。App默认验证产物 `release-fd20ed68.bundle` 对应源码提交 `3254daaa5803f25a64cd2c705aced68491b65c24`，哈希见 `final-source-sha256.json`；后续按需touch监听产物 `notouch-d35169f4.bundle` 对应 `c4a322dee481cea5ffe498808172aac1a2a966e0`，哈希见 `notouch-source-sha256.json`。两个产物的功能和性能样本分开记录。
- Android 真机：HUAWEI/HONOR PCT-AL10，Android 10 / API 29，序列号 `46H0219123025760`，1080×2310 / DPR 3；系统配置 `zh_CN`、fontScale `1.0`，fixture 简中、浅色。
- 宿主：LynxExplorer `com.lynx.explorer`，AppVersion 1.0；同一 PID `12115`。`SystemInfo` 实测 `lynxSdkVersion=4.0`、`engineVersion=4.0`、`runtimeType=quickjs`。
- DevTool client：`android:46H0219123025760:8901`。初始业务页 session 6；有效隔离回归会话 10 至 18，均为原生 Lynx 会话；最终默认验收 session 18。
- 本轮不是 Flutter 宿主验收。相邻业务 Flutter 锁文件为 `service-fees-flutter/pubspec.lock`：`lynx_view 1.13.4`、本地 `lynx_view_android 1.12.4`、本地 `lynx_view_ios 1.11.0`；它们未用于 Explorer 采样。
- fixture：`artifacts/release-0.3.17/native/probe.tsx`、`probe.css`、`lynx.config.ts`，通过公共入口 source alias 消费 UI；不写 UI / Demo 共享 dist。
- 构建：`npm exec -- rspeedy build -c artifacts/release-0.3.17/native/lynx.config.ts --mode production`。`engineVersion: '4.0'`、CSS 继承、CSS inline variables / rule、MultiTouch 与 Demo 保持一致；最终在 `pluginReactLynx` 配置 `enableNewGesture: true`。
- `127.0.0.1:3117` 独立 HTTP 服务，使用 `adb reverse tcp:3117 tcp:3117`。打开时使用带独立 query 的 URL，避免 Explorer 重载旧 Bundle 缓存。

本轮是生产模式 Bundle + Explorer 调试宿主，DevTool 保持连接。未重启或清理宿主，不声称独立 release APK、iOS、Flutter 或无调试器性能通过。构建成功但有 Node MaxListeners / ObjectRef 警告；这些不作为内存泄漏结论。

## 固定场景与原始证据

两个后端使用同一 Bundle、同一页面切换，500 条固定数据；每项 64px、两行文字、无远程资源；列表 360×560 逻辑像素。测试 fixture 从 Flex 根改为 Linear 根以避免自身 `flex:0` 与 `height` 的测量冲突，此前高度为 0 的探索产物不列入性能数据。

每轮重挂载列表、等待 800ms，执行 `dumpsys gfxinfo com.lynx.explorer reset`；随后 12 次向上、8 次向下，物理坐标固定为 `(540,1850)→(540,750)` / 反向，每次 350ms，逐条独立 adb 调用；最后采集 `dumpsys gfxinfo ... framestats`。采样期间不截图、不查树、不读 console。20 次操作约 14–15 秒；精确 UTC 毫秒起止及每次退出码见各 `*-steps.json`。原始统计和滚动帧数据见各 `*-gfxinfo.txt`。

所有证据保存在本机 `artifacts/release-0.3.17/native/`；统计用 Android HWUI 系统汇总，不能单独归因到 JS / 布局 / GPU。系统 `High input latency` 对每帧都记数且与 Janky 不一致，报告不把该计数解释为真实逐次输入延迟。未抓 Perfetto，也没有峰值内存结论。

## 配置缺失的功能对照

`enableNewGesture` 未开启时，自有 MTS 真实下拉多次无 `offset`、无 `phase`、不触发 `onRefresh`；同页普通上滑可以滚动，命令 `startRefresh()` 能成功。官方兼容 `feed-list + mts` 同样无法真实下拉；`feed-list + native` 正常产生 `pulling → ready → refreshing → success → idle`。因此根因是宿主 Bundle 配置缺少官方所需开关，不能据此归因到自有 MTS 实现。

开启 `pluginReactLynx({ enableNewGesture: true })` 后，自有 MTS 真实下拉出现 `pulling → ready → refreshing → success → idle`，阈值前取消出现 `pulling / ready → idle`；注入 700ms Promise 拒绝后出现 `refreshing → error → idle`，错误态保留约 1200ms，列表回弹。原始状态：`final_success.json`、`final_failure.json`。兼容原生失败对照：`legacy_failure.json`。没有把命令刷新冒充真实下拉。

未启用开关时 DOM 仍有 `has-react-gesture=true`；该属性只能证明已绑定，不能证明引擎已启用手势。打开开关前的 `compat_mts_without_newgesture.json` 保留官方兼容诊断。

## 产物与性能结果

| 产物 | SHA-256 | 字节 | 用途 |
| --- | --- | ---: | --- |
| `baseline-3dfde3d.bundle` | `3dfde3dbeecdd52e0e1baae82630815eba060d16c4b1bcdeb98b42f4935c73dd` | 1033049 | 未开新手势的初始对照 |
| `newgesture-b737252b.bundle` | `b737252b92df6f56bd45fc87643a1fa6fe360d130b90583a04db41598d8aefea` | 1033178 | 开关修正后的两轮基线 |
| `intercept-7596baa5.bundle` | `7596baa5a2da353eb22cfe5c9379b089fbc54c158404e05d28624ba52f2b6f38` | 1033252 | 仅归属变化时进行手势仲裁 |
| `throttle-7d5212cc.bundle` | `7d5212cc18a6375bf2392b071c0060cbdb9ed2242d48ff62860709e0639d9096` | 1033288 | 无显式主线程视觉回调时恢复200ms原生滚动事件节流 |
| `ownnative-99d32a85.bundle` | `99d32a85ec6b9c7113b2ebb53654a6d73ede520e92156b17a2883a3ef1818b3c` | 1033475 | 自有native/native显式对照 |
| `release-fd20ed68.bundle` | `fd20ed68026619b470ca6d4ebac96be67b8b9748ffb0d4a79bcc6ea8b27b2dfc` | 1033601 | 最终App默认native/native验证 |
| `notouch-d35169f4.bundle` | `d35169f456830a6409b0c0521963b0dace5049b001d2898af5410679684c65d9` | 1033610 | App按需绑定主线程touch监听；显式MTS与自有native两对 |

| 采样文件前缀 | 后端 | 帧 | Janky | 比例 | P95 | P99 |
| --- | --- | ---: | ---: | ---: | ---: | ---: |
| `default` | 默认，未开新手势 | 801 | 37 | 4.62% | 16ms | 24ms |
| `legacy` | feed-list/native，未开新手势 | 848 | 17 | 2.00% | 13ms | 21ms |
| `final-default-1` | 默认，开新手势 | 759 | 59 | 7.77% | 18ms | 25ms |
| `final-legacy-1` | feed-list/native，开新手势 | 873 | 8 | 0.92% | 12ms | 16ms |
| `final-default-2` | 默认，开新手势 | 770 | 56 | 7.27% | 18ms | 24ms |
| `final-legacy-2` | feed-list/native，开新手势 | 811 | 13 | 1.60% | 13ms | 18ms |
| `intercept-default-1` | 默认，仲裁优化 | 777 | 45 | 5.79% | 17ms | 23ms |
| `intercept-legacy-1` | feed-list/native，同产物 | 808 | 15 | 1.86% | 13ms | 18ms |
| `throttle-default-1` | native/mts，200ms | 800 | 35 | 4.38% | 16ms | 22ms |
| `throttle-legacy-1` | feed-list/native，同产物 | 597 | 12 | 2.01% | 13ms | 19ms |
| `throttle-default-2` | native/mts，200ms | 785 | 41 | 5.22% | 17ms | 23ms |
| `throttle-legacy-2` | feed-list/native，同产物 | 817 | 19 | 2.33% | 13ms | 19ms |
| `ownnative-default-1` | 自有native/native | 811 | 29 | 3.58% | 12ms | 20ms |
| `ownnative-legacy-1` | feed-list/native，同产物 | 807 | 30 | 3.72% | 14ms | 20ms |
| `notouch-mts-1` | 显式自有native/mts，按需touch监听 | 798 | 25 | 3.13% | 14ms | 21ms |
| `notouch-native-1` | 自有native/native，同产物 | 805 | 24 | 2.98% | 11ms | 19ms |
| `notouch-mts-2` | 显式自有native/mts，按需touch监听 | 783 | 26 | 3.32% | 15ms | 21ms |
| `notouch-native-2` | 自有native/native，同产物 | 798 | 18 | 2.26% | 11ms | 20ms |

可见条目查询返回真实 `row-*`、位置和矩形；滚动内容高度 32000px、视口 560px，20 次操作后 scrollTop 约 2174–2289px。`default_performance_metrics.json`、`legacy_performance_metrics.json` 保留首轮完整回调与可见条目。原生截图 `default-initial.jpeg` 实际是向下滚动后的记录 23–31，保留文件名但不作为首屏 golden。

开关修正后的两轮均显示当时默认的 MTS 刷新较兼容后端有更多慢帧；减少仲裁调用、恢复默认200ms事件节流后虽有改善仍存在差异。因此最终App保留原生刷新。自有native/native与兼容native在同组表现接近；该组两者均出现19/20项Slow UI thread及Frame deadline missed，记录为同组系统背景条件，不能跨批次宣传绝对收益。仅一组native/native性能样本不等于所有设备、刷新动画或极端负载无回归。

## 最终复验与恢复

最终默认fixture不传 `backend` / `refreshMode`。原生DOM确认为 `refresh → refresh-header + list`，`list.scroll-event-throttle=200`；完整证据 `release-default-tree.json`。实际下拉成功1次，失败1次：成功700ms请求后回idle；失败700ms请求后error保留1202ms再回idle。`release_default_success.json`、`release_default_failure.json` 与 `release-default-returned.jpeg` 显示回到正常行1–9；最终console仅ReactLynx运行时版本信息，详见 `release-console.txt`。MTS在200ms版本的成功/失败也已复验，见 `throttle_success.json` / `throttle_failure.json`，其较高慢帧成本保留如上。

最终默认切换仅改变控制器默认选值；最终页面原生树与已采样的显式native/native一致，因此复用该性能样本，没有为报告文字再构建或采样。iOS未连接、未验收。

用户要求继续优化后，在保留App原生默认的基础上，自有MTS改为只在外部订阅时绑定对应 `main-thread:bindtouch*`；Web保留原触摸逻辑，App的NativeGesture保留。新fixture用 `mode(false,true)` 显式选MTS，以 `mode(false,false,true)` 显式选自有native，避免与后端差异混淆。会话19的同产物两对结果如 `notouch-*`；每轮仍为同500行、20次滑动，原始帧与时间窗口齐全。两对均缩小慢帧差距，P95仍较native高3–4ms。本轮没有采Trace，不能声称已经精确量化某个函数的耗时；历史批次系统背景条件不同，绝对降幅不作为统计显著性结论。

按需监听版MTS真实成功下拉1次、失败下拉1次，`pulling → ready → refreshing → success/error → idle`，失败反馈1201ms后回idle，console无新增错误，详见 `notouch_success.json` / `notouch_failure.json`。源码提交为 `c4a322dee481cea5ffe498808172aac1a2a966e0`，文件哈希见 `notouch-source-sha256.json`。发布负责人另完成真实编译/动作25项、类型、构建、独立包、pack及3项浏览器回归；这些代码检查不替代本报告的设备与宿主边界。保留App原生默认和显式MTS适配要求。

MCP `Device_openPage` 首次超时后旧session 6消失，期间前台曾为 `com.youzi.autoding`；Explorer PID保持且crash buffer无本日Explorer崩溃，不能将该导航现象认作组件崩溃。随后adb deep link成功打开隔离页面，未force-stop、未清数据。过程中独立服务曾退出143且adb reverse映射消失，重新建立映射后继续，加载失败不计入功能或性能通过。

结束检查原业务URL `http://127.0.0.1:3110/app.lynx.bundle?v=probe`：宿主机curl退出7、HTTP `000`，原3110服务已不可达。只读查找发现多个业务Bundle但无法确认与初始session 6同次构建，故没有用其他产物替代或重建业务工程；按后续优化要求保持独立3117服务与隔离测试页session 19可用。原业务页未恢复，不声称无损恢复。
