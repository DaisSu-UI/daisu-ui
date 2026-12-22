# Flutter 宿主模板

先在空目录 flutter create --platforms android,ios daisu_host，再复制本目录的 lib 和 pubspec.yaml，运行 flutter pub get、flutter analyze。通过 --dart-define=LYNX_MANIFEST_URL=https://your-domain.example/manifest.json 指定 Manifest。

模板按 lynx_view 1.13.4 的 Dart API 编写。加载当前 UI 的 Lynx 4.3 Bundle 时，在宿主工程使用已适配 4.3 的自维护 lynx_view，核对原生引擎与 XElement 注册。公开版 1.13.4 的平台包仍锁定 Lynx 4.0.0。重新构建、替换远端 Bundle 并更新 Manifest 哈希。详见文档站 Flutter 接入与兼容性总表。

模板校验后通过 127.0.0.1 提供本机 Bundle 服务。Android 发布构建需配置 INTERNET 权限及仅针对回环地址的 HTTP 例外；iOS 需核对 ATS 本机访问策略。具体片段见文档站 Flutter 完整接入。

窗口与字号：LayoutBuilder 读取 LynxView 实际可用尺寸，MediaQuery 读取当前窗口与系统 TextScaler。首次通过 initData 注入，变化后在布局完成时通过 daisu.environment.changed 事件同步；Bundle 发出 daisu.environment.ready 后重新发送最新快照，避免加载期间的变化丢失。控制器不重建，输入和路由状态保留。Android 14+ 非线性字号按 1–128px 的实际缩放值传递。

Bundle 页面根部使用 ConfigProvider，默认跟随宿主字号；fontScale={1} 可固定局部字号。viewport 由当前插件的原生布局同步，UI 默认使用 %/vw/Flex；本插件没有更新 screen metrics 的 Dart API，自定义 rpx 页面仍需在原生宿主接入 screen metrics 更新。不要同时开启原生引擎字号缩放再应用这套前端缩放，以免重复放大。折叠屏和 Android/iOS 大字号真机验收独立记录。

图片编辑：`ImageEditor` 与 `ImgCropper` 默认自动选择浏览器/App；App 需在 ConfigProvider 注入 imageEditorAdapter。Android/iOS 优先通过独立 `daisu_lynx_image` pub Git 插件使用共享原生核心；接线和可选 Dart 协议参考见 [Flutter 图片编辑接入](../flutter-image-editor/README.md)。无需 Flutter 编辑页面，宿主只处理原生图片操作、文件、权限及可选选图。
