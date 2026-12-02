# 高德 JSAPI 2.0 渲染方式实测（2026-12-01）

当前 Lynx Web 组件库建议保留 iframe + 3D。该设备上各方案的连续相机平移均接近 60 FPS；SDK 就绪后到地图 complete 的中位数，普通 DOM + 3D 为 81.5ms，iframe + 3D 为 81.8ms，未观察到值得重做 DOM 层级/滚动/手势同步的性能收益。2D 也没有测出稳定优势，因此不因本次测量切换默认视图模式。

## 条件与方法

- Chrome 154，本机 Linux；Intel UHD Graphics 770（Mesa/ANGLE），20 个逻辑核心，devicePixelRatio=1.25。
- 高德 JSAPI 2.0，同一 Key、同一 PlaceSearch 插件、同一初始中心（GCJ-02：117.1322, 36.6726）、缩放16、430×500 CSS px。
- 普通 DOM 与额外一层 iframe，各比较2D、3D且俯仰0°；补测3D俯仰48°。每种3次，交错顺序，每次8秒按相同轨迹连续平移相机，合计18次、144秒平移。
- 采用正常桌面 Chrome 和实际 Intel GPU，所有样本页面保持前台，无脚本错误。Playwright 在沙箱内启动被 setsockopt EPERM 拦截，随后改用正常浏览器打开本地基准页，将结果写回本地服务。
- 地图就绪指本地用例开始到高德 complete；另一列单独计算 SDK script.onload 后到 complete。帧率/P95来自连续相机平移期间的 requestAnimationFrame 采样，长任务来自对应地图文档的 PerformanceObserver。

## 结果（中位数，长帧/长任务为各方案3次合计）

| 方案 | 次数 | 地图就绪 ms | SDK就绪→地图complete ms | FPS | P95帧间隔 ms | >50ms帧 | 长任务 ms |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| 普通 DOM · 2D | 3 | 194.8 | 75.2 | 59.95 | 16.8 | 0 | 0 |
| iframe · 2D | 3 | 212.8 | 108.8 | 59.95 | 16.8 | 0 | 0 |
| 普通 DOM · 3D（0°） | 3 | 176.6 | 81.5 | 59.95 | 16.8 | 0 | 0 |
| iframe · 3D（0°） | 3 | 202.6 | 81.8 | 59.95 | 16.8 | 0 | 0 |
| 普通 DOM · 3D（48°） | 3 | 192.8 | 77.7 | 59.95 | 16.8 | 0 | 0 |
| iframe · 3D（48°） | 3 | 190.8 | 90.4 | 59.95 | 16.8 | 0 | 0 |

## 解释与范围

普通 DOM + 3D 的总就绪中位数更低，但其 SDK 加载中位数也更低。没有清空浏览器 HTTP 缓存，不能将总就绪差异当成容器改造带来的固定百分比收益，更不能当成整页性能提升。首个普通 DOM + 2D 样本为538.2ms，包含首次脚本/资源状态，与后续热资源样本不同。

各方案都达到该显示器约60Hz的上限，此测试只能说明当前负载下未观察到流畅度差异，不能据此推断低端手机同样没有差异。测试场景为SDK层相机连续平移，不是完整Lynx页面、真实触摸输入延迟、Flutter原生端或离屏GPU内存验收。48°场景改变了视角，仅用来观察实际3D需求下的代价。

记录了 performance.memory 的 JS 堆估计，但同源框架共享渲染进程且未控制GC（部分样本结束堆量低于开始），故不据此比较单地图内存，也不把它当作GPU/进程总内存。跨域资源 transferSize=0 也可能来自缺少TAO，不等同于缓存命中。

保留 iframe 还能避免高德位置计算穿过 Lynx Web ShadowRoot 导致的 NaN；普通 DOM 方案仍需额外实现 ShadowRoot 外挂载、位置、层级、滚动和手势同步，相关成本未计入本次SDK测试。

所有测试配置和报告均保留在本机；Key与安全密钥只读取被Git忽略的 .env.local，原始结果输出会脱敏。没有提交、发布或上传测试文件。

原始数据：[results.json](../../artifacts/map-benchmark/results.json)；聚合数据：[summary.json](../../artifacts/map-benchmark/summary.json)；本地测试用例：[case.js](../../artifacts/map-benchmark/public/case.js)。


## 配套页面回归

正常浏览器探针验证：搜索结果20条，标题匹配高亮2处、地址高亮0处，搜索框32 CSS px。点击索引2的地点后仍在索引2，列表顺序保持不变，面板收起且额外POI请求0次。另已验证 VideoPreview 复用1个 Video，关闭后标签与视频src释放。结果附在同一本地 results.json 的 ui-probe / video-ui-probe 条目中，不混入性能样本统计。
