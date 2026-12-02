# MapView / Video 与地图场景

组件库提供 MapView、Video 与对应的无样式 Root/Parts。Demo 独立详情为 `/ui-demo/map`、`/ui-demo/video`，地图详情内进入 `/ui-demo/map-picker`（选址）与 `/ui-demo/map-location`（位置详情），两个场景复用 FloatingPanel。

H5 地图使用高德 JSAPI 2.0、PlaceSearch.searchNearBy，坐标统一为 GCJ-02，支持标记点击/拖动、地图选点、缩放/旋转、倾斜视角、明暗主题与附近地点查询。SDK 仅在浏览器地图挂载时加载，不加入原生 Bundle。高德 SDK 在独立 iframe 文档中运行，避免其父节点位置计算跨过 Lynx Web 的 ShadowRoot；容器尺寸为零时不创建或 resize 地图，complete 前不下发相机指令。H5 入口通过 registerDaisuWebComponents 的 map 参数配置 Web Key 与 securityJsCode 或 serviceHost；Demo 从 apps/demo/web/.env.local 的 PUBLIC_AMAP_* 读取，模板为同目录 .env.example。没有配置时明确报错，不显示虚构底图或附近地点。3D 建筑效果受地图数据覆盖影响。定位按钮返回示例地点，不读取用户位置。

选址页按参考图采用上方地图、左上取消/右上确认、地图左下回到示例地点、底部矩形灰底搜索、白底地点列表和选中勾。保留库主题色与可拖动面板；搜索通过键盘提交。地点名称15px、地址12px、搜索文字14px、搜索框高度32px，并跟随公共字号变量。点击 POI 仅移动相机/图钉并收起面板，取消待执行查询，不触发新的周边搜索。未就绪或失败时选择为空且禁用确认，只在真实 POI 返回或地图交互之后显示选择结果；示例坐标仅用于初始相机。确认仅展示本地选址结果，不向其他用户发送消息。

MapView、Video 和 VideoPreview 默认 mode=auto。组件内部通过 SystemInfo.platform 与 initData.nativeElements 选择浏览器或已注册的原生后端，业务页面不再重复判断。保留 native/browser/none 显式覆盖；VideoPreview 的 mediaMode 仅作旧调用兼容，内部统一复用 Video，保留封面、默认不自动播放、独立实例和 Escape 关闭。关闭后立即移除播放器，即使受控调用方未及时更新显示状态也不会继续播放。

原生扩展位于 Flutter 宿主本地 lynx_view_android/lynx_view_ios。地图复用宿主高德 SDK、Key 和隐私状态；宿主声明 initData.nativeElements，浏览器使用 browser 模式，旧宿主缺能力时显示提示。UI 库和普通构建不依赖业务或 Flutter 仓库。

类型与构建、协议模型、环境/CSS/架构检查按构建日志记录。Android 原生代码以 Lynx 4.0 与公开高德 SDK 做定向编译，不等于当前 Flutter 项目完整构建；iOS 和真机交互未验收。Rstest 受本地端口 EPERM 限制，浏览器自动启动受沙箱 setsockopt EPERM 限制。未配置真实高德 Web Key 时不能宣称真实底图与地点服务已经验收。

搜索结果按服务返回顺序渲染，不将选中项提到首位；仅地点主标题中的匹配关键词使用主题色，详细地址保持原色。关键词搜索时清空旧选择且不默认选择首项，列表点击仅更新原位置的勾选与相机位置并收起面板。


## 正常 Chrome 浏览器回归

Playwright 启动仍被沙箱 setsockopt EPERM 拦截，随后用本机正常 Chrome 154 执行本地页面探针。地图搜索返回20条：主标题匹配高亮2处、详细地址匹配高亮0处，搜索框为32 CSS px。选择第三条后仍在索引2，列表原顺序未改变，面板收起，额外 POI 查询请求0次。

VideoPreview 默认 auto 打开后仅有1个 daisu-video、0个旧 daisu-rich-media，实际 HTML5 video 已创建，初始暂停且播放区域248 CSS px。关闭后 daisu-video 为0且 src 已释放。这是浏览器回归，不代表 Flutter 原生播放验收。

高德 iframe/普通DOM与2D/3D的18次实测结果见 [高德渲染方式实测](amap-rendering-benchmark-2026-12-01.md)。
