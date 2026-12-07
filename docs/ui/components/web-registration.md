# 浏览器能力注册

浏览器扩展入口 @daisu-ui/ui/web 用于 H5 地图、视频、富文本媒体、图片裁剪与二维码导出。注册代码运行在浏览器宿主入口，在创建 lynx-view 之前调用；不能放入 ReactLynx 页面或原生 Bundle。原生环境继续使用宿主能力，这些函数不会为 Flutter 自动安装原生组件。

```tsx
import { registerDaisuWebComponents, registerRichTextMedia, registerImgCropper, registerImageEditor, registerQrCodeExport, registerMapElement, registerVideoElement } from '@daisu-ui/ui/web';
```

## 浏览器入口

统一注册会依次注册富文本音视频、图片裁剪、二维码导出、高德 JSAPI 2.0 地图与 HTML5 视频，也可以只调用需要的单项函数。统一注册支持可选的 map 配置（key、securityJsCode、serviceHost），registerMapElement 也接收此配置；其他单项注册无参数，所有注册函数无返回值；已有同名自定义元素时跳过注册，可重复调用。

```ts
import { registerDaisuWebComponents } from '@daisu-ui/ui/web';

// 在浏览器宿主挂载 lynx-view 前执行。
registerDaisuWebComponents({ map: { key: "你的 Web Key", securityJsCode: "你的安全密钥" } });
```

registerRichTextMedia 对应 [RichText 富文本](rich-text.md) 音视频；registerImgCropper 对应 [ImgCropper 图片裁剪](img-cropper.md)，registerImageEditor 注册 [ImageEditor 图片编辑](image-editor.md) 的异步 Canvas 处理器；registerQrCodeExport 对应 [QRCode 二维码](qr-code.md) 导出。registerMapElement 对应 [MapView 地图](map.md)；registerVideoElement 对应 [Video 视频](video.md)。地图 SDK 按需从 webapi.amap.com 加载，底图与地点来自高德，需配置 Web Key 和 securityJsCode 或 serviceHost。图片跨域读取和媒体播放遵循浏览器权限与资源 CORS 设置，注册不代表目标资源一定可播放或导出。

## 函数签名

### registerDaisuWebComponents

```ts
registerDaisuWebComponents(options?: { map?: BrowserMapOptions; }): void
```

### registerRichTextMedia

```ts
registerRichTextMedia(): void
```

### registerImgCropper

```ts
registerImgCropper(): void
```

### registerImageEditor

```ts
registerImageEditor(): void
```

### registerQrCodeExport

```ts
registerQrCodeExport(): void
```

### registerMapElement

```ts
registerMapElement(config?: BrowserMapOptions): void
```

### registerVideoElement

```ts
registerVideoElement(): void
```

## 数据类型

```tsx
export type BrowserMapOptions = {
  key?: string;
  securityJsCode?: string;
  serviceHost?: string;
};
```

## 源代码

[registerDaisuWebComponents 组件源码](./sources/web-registration/index.ts.txt) · [registerRichTextMedia 组件源码](./sources/web-registration/richTextMediaElement.ts.txt) · [registerImgCropper 组件源码](./sources/web-registration/imgCropperElement.ts.txt) · [registerImageEditor 组件源码](./sources/web-registration/imageEditorProcessor.ts.txt) · [registerQrCodeExport 组件源码](./sources/web-registration/qrCodeExportElement.ts.txt) · [registerMapElement 组件源码](./sources/web-registration/mapElement.ts.txt) · [registerVideoElement 组件源码](./sources/web-registration/videoElement.ts.txt) · [文档源码](./sources/web-registration/docs.md.txt)
