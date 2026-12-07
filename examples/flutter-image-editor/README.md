# Flutter 图片编辑接入与协议参考

## 推荐：独立原生插件

Android/iOS 新项目优先使用独立仓库 [image-native](https://github.com/DaisSu-UI/image-native) 的 `daisu_lynx_image`，与地图、视频保持相同的原生核心加双入口结构。Flutter 无需安装 npm 或运行 Autolink：

```yaml
dependencies:
  daisu_lynx_image:
    git:
      url: git@github.com:DaisSu-UI/image-native.git
      ref: v0.1.0
      path: packages/flutter/daisu_lynx_image
```

```dart
import 'package:daisu_lynx_image/daisu_lynx_image.dart';

// 接入现有 host.call 分发器；权限、选图和上传仍由业务宿主处理。
if (DaisuLynxImage.methods.contains(method)) {
  return await DaisuLynxImage.handle(method, args);
}
```

该包共用 Android Bitmap/Canvas 和 iOS ImageIO/UIKit 核心，提供 prepare/export/compress/release/save。`media.image.choose` 由宿主选图器返回 `{uri}` 或 null；save 必须先取得系统权限。iOS 执行 pod install 后完整重编译。原生 Lynx 宿主使用同仓库的 npm/Autolink 入口；同一 App 不混用两种注册来源。完整平台配置、限制及验证状态见独立仓库的 docs/flutter.md、docs/native.md；当前插件支持 Android/iOS，鸿蒙未实现。仓库为私有，消费方需具备读取权限。

## 可选：Dart 协议参考实现

下文源码保留为协议测试和自定义宿主的参考。它使用 Dart 图片库，与上述原生插件是两个可选后端；同一调用链选择一个处理器。

`ImageEditor` 和 `ImgCropper` 的 App 模式共用本适配器。编辑页面、手势与历史全部在 Lynx 内；Flutter 只负责准备图片、执行导出及清理临时文件，不跳转另一个裁剪页面。

本目录是可复制的 Dart 实现和测试，不是已发布的 pub 插件。将 `lib/daisu_image_editor.dart` 复制到 Flutter 项目，并添加 `image: ^4.11.0`。无需额外 Android/iOS 图片编辑 SDK 配置；选图、相册保存涉及的权限沿用宿主现有配置。鸿蒙需确认实际 Flutter SDK、文件插件和选图实现，不能直接视为已验收。

```sh
dart pub get
dart analyze
dart test
```

## Flutter 创建与桥接

```dart
final editor = DaisuImageEditorAdapter(
  temporaryDirectory: await getTemporaryDirectory(), // 宿主已有 path_provider
  readImage: (uri) async {
    // 网络图片请使用项目现有下载器，处理鉴权、域名策略及大小限制。
    final file = uri.startsWith('file:')
        ? File.fromUri(Uri.parse(uri)) : File(uri);
    return file.readAsBytes();
  },
  chooseImage: () async {
    final photo = await ImagePicker().pickImage(source: ImageSource.gallery);
    return photo?.path; // 用户取消返回null
  },
);

// 接入现有 host.call 的分发器；不是新建另一套消息通道。
switch (method) {
  case 'media.image.prepare':
  case 'media.image.export':
  case 'media.image.release':
  case 'media.image.choose':
    return await editor.handle(method, Map<String, dynamic>.from(args));
}
```

以上 `getTemporaryDirectory`、`ImagePicker` 来自宿主的 `path_provider`、`image_picker`；本适配器通过回调注入，不强制依赖具体选图/下载插件。桥接沿用宿主已有请求ID和成功/失败回包，捕获异常后返回错误，前端Promise必须reject。单个适配器同一时刻执行一个准备/导出任务，忙碌时拒绝新任务。不要在build中反复创建；宿主所有者销毁前先持久化结果，再调用 `await editor.dispose()`。

## Lynx 使用

```tsx
import { ConfigProvider, ImageEditor, ImgCropper, createImageEditorAdapter } from '@daisu-ui/ui';

// 模块级或useMemo保存稳定身份；host.call为应用现有的请求/回包桥。
const imageEditorAdapter = createImageEditorAdapter((method, params) => host.call(method, params));

<ConfigProvider imageEditorAdapter={imageEditorAdapter}>
  <ImageEditor src={photoUrl} show={editing} onShowChange={setEditing}
    onConfirm={result => { 'background only'; upload(result.tempFilePath); }} />
  <ImgCropper imgSrc={photoUrl} show={cropping} onShowChange={setCropping}
    aspectRatio="1:1" onConfirm={result => { 'background only'; updateAvatar(result); }} />
</ConfigProvider>
```

两者默认auto，浏览器自动使用Canvas，App自动使用适配器。浏览器宿主在挂载lynx-view前执行 `registerDaisuWebComponents()`（来自 `@daisu-ui/ui/web`）；业务代码无需平台分支。已有浏览器ImgCropper模式与ref方法保留。App可选使用native或app显式指定；ImageEditor显式模式为app。

## 坐标及文件生命周期

1. `media.image.prepare({uri})`读取原文件，在isolate中检查格式和像素尺寸、解码首帧、修正EXIF方向，写入规范化PNG；返回 `{uri:"file:///…png",width,height}`。Lynx预览必须显示这个uri。
2. `media.image.export(request)`只接受本适配器准备的source。顺序为顺时针90度倍数旋转→按旋转后坐标轴翻转→裁剪→缩放→编码。crop为原图像素坐标，可带小数；output是目标整数尺寸。返回 `{tempFilePath,width,height,fileType}`，路径代表已完成写入的真实文件。
3. `media.image.release({uri})`只删除适配器创建的文件，重复调用无影响，不删除用户原图。准备图关闭后由组件释放；导出结果由调用方在上传或持久化后通过ref.releaseResult或release能力释放。宿主dispose会清理剩余文件。

PNG保留透明，JPEG合成白底；最大输入20MB/2400万像素，最大输出4096×4096；GIF/WebP只处理首帧。不能将“调用成功”或“任务已启动”当作导出完成。文件大小限制在解码前执行；网络读取器还应在下载过程中限制大小。源码使用Dart isolate避免UI线程执行编解码，但不承诺大图耗时；需要更快时可用原生实现替换同一协议。

JS超时只停止等待，无法终止已运行的isolate；组件会隔离迟到回包并尝试释放文件。桥本身也需合理超时（应长于组件等待时间）；丢失回包产生的文件由宿主生命周期兜底清理。
