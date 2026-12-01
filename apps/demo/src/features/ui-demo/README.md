# Daisu UI 组件 Demo

独立示例通过 daisu-ui 的公开 API 组合组件，不依赖业务工程。

“关于我们 → 偏好设置 → 字体大小”支持跟随系统及 100% / 125% / 150% / 200% 四个预览档位，实时作用于整个 Demo。页面内提供文字、输入框和 Portal 弹层预览；切换字号不重置输入，返回其他组件页后仍沿用选择，选“跟随系统”恢复宿主字号。

运行 npm run ui:demo:dev 后访问 http://localhost:3091/#/ui-demo/index；组件可通过 #/ui-demo/button 等地址独立打开。浅深主题由初始化数据和示例工具栏控制。

## 官方 LynxExplorer 真机预览

先在仓库根目录执行 `DAISU_UI_AUTO_SYNC=0 npm run ui:demo:build`，再进入 `apps/demo` 执行 `npm run dev -- --host 0.0.0.0 --port 3101`。开发服务同时提供 `app.lynx.bundle`；只启动 Web 服务不会自动重建原生 Bundle，原生源码修改后需重新构建并重新打开页面。构建、截图验收和浏览器回归串行执行，避免读到正在替换的资源。

USB 连接时执行 `adb -s <设备序列号> reverse tcp:3101 tcp:3101`。Explorer 打开 `http://127.0.0.1:3101/app.lynx.bundle`，也可通过 `lynx://open?url=<encodeURIComponent(完整 Bundle URL)>` 唤起。内层 URL 示例：

```text
http://127.0.0.1:3101/app.lynx.bundle?fullscreen=true&demo_page=/ui-demo/fab&demo_theme=dark&demo_locale=zh-CN
```

Explorer 把 `demo_page`、`demo_theme`、`demo_locale` 作为 camelCase globalProps 提供给独立 Demo；显式 initData 中的 page / theme / locale 优先。Demo 使用宿主 screenWidth 初始化视口。生产 H5 目录与开发输出分开，启动开发服务不会清空生产 H5 产物。

页面载入后先确认内容稳定，再操作和截图；系统通知和 Android Activity 过渡不应进入视觉基准。Explorer 适合验证原生 UI，Flutter 的键盘、安全区、返回等联动仍须在 Flutter 宿主验收。功能和性能分别记录，见 `docs/quality/android-explorer-2026-11-30.md`。

重型示例通过内部 `DeferredDemoPanel` 分段挂载：Table / Swiper / QrCode 在接近视口后挂载并保留状态，Swiper 离屏暂停自动播放；Calendar 保留观察器没有回调时的串行延迟兜底。不要一次挂载全部表格或在后台同时播放所有轮播。`e2e/heavy-examples.spec.mjs` 检查滚入后展示、离屏暂停 / 返回恢复及气泡动态改宽；这些浏览器检查不代替原生性能 Trace。

图片、视频、音频使用本仓库维护的本地资源，插画源文件位于 apps/demo/assets-source，生成命令位于 scripts/generate-demo-assets.mjs。图标名称由公共 iconNames 生成分类，图形来自 Tabler Icons。

原生构建将本地图片内嵌为 Base64，适用于只分发 Bundle、没有静态资源服务的宿主，避免把 `/static/image/...` 交给原生图片加载器。浏览器构建仍使用相对路径加载图片。音视频为独立资源，原生宿主需提供可访问的媒体地址或对应资源服务。

组件变更时同步 docs/ui/components、AI 指南和 LLM 文档，并通过测试、类型检查及构建。需要真实宿主能力的示例由使用方注入接口。

滚动与层级：所有示例和库内滚动容器已显式设置 `style.zIndex=0`（不依赖标签选择器），按 Lynx 官方规则建立原生滚动层叠上下文。Steps 数字、Swiper 指示器、AvatarGroup、Calendar 日期等带层级的内容需保留在所属滚动容器内；不要通过提高 z-index 掩盖滚动脱离。组件自身的局部层级和实际 fixed 浮层分别保留。设备复测请检查这些页面的外层滚动、日历首次打开、Sticky 吸顶与滚回复位。

语言与关于页面：从首页底部进入“关于我们”（`#/ui-demo/about`），统一切换简体中文、English、繁體中文及主题。页面展示实际包版本、组件数量、MIT 许可和 GitHub/npm/文档入口。浏览器保存语言偏好；初始化参数 `locale` 优先于浏览器保存值。原生宿主可通过 initData.locale 指定起始语言，项目链接在原生端展示地址。组件值、ID、表单输入和示例代码不参与文案转换。浏览器标题由单一活动路由监听器同步，保留页面不会覆盖当前详情标题。
