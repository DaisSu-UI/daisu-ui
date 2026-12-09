# ImgCropper 图片裁剪

头像裁剪器用于单次选取图片区域、旋转和导出。默认auto选择浏览器Canvas或App的Lynx界面；App通过ConfigProvider.imageEditorAdapter提供图片处理能力，复用ImageEditor导出协议。

```tsx
import { ImgCropper } from '@daisu-ui/ui';
import { ImgCropperRoot } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 打开裁剪器

默认 `mode="auto"` 自动选择浏览器/App，通过 `show` 控制显示，`imgSrc` 指定图片，`onConfirm` 返回真实结果；App在ConfigProvider注入imageEditorAdapter。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [show, setShow] = useState(false);

<Button
  label="裁剪图片"
  onTap={() => {
    'background only';
    setShow(true);
  }}
/>
<ImgCropper
  show={show}
  onShowChange={setShow}
  imgSrc="https://example.com/photo.jpg"
  onConfirm={(result) => {
    'background only';
    console.log(result);
  }}
/>
```

## 组件样式

### 裁剪尺寸

通过 `imgWidth` 和 `imgHeight` 指定图片初始显示尺寸；裁剪框比例由 `aspectRatio` 控制。

```tsx
<ImgCropper show={false} imgWidth={280} imgHeight={280} />
```

## 平台与资源说明

默认mode=auto：浏览器使用既有Canvas方案，App使用Lynx裁剪界面和ConfigProvider.imageEditorAdapter。App选图由adapter.chooseImage提供；旋转支持90度倍数；downloadResult仅浏览器支持，原生结果由调用方上传/保存。浏览器宿主须在挂载 lynx-view 前调用 daisu-ui/web 的 registerDaisuWebComponents，。支持20MB以内 PNG/JPEG/WebP/GIF 本地选图、拖动、双指/滚轮缩放、旋转及锁边。aspectRatio 控制裁剪框，imgWidth/imgHeight 仅为图片初始尺寸。导出真实 PNG/JPEG；tempFilePath 为页面内 Blob URL，关闭时保留，revokeResult 或卸载时释放，刷新后失效。持久化时需保存实际位图内容；跨域图片需允许 CORS。实例方法返回 true 表示请求已发送，onConfirm 才代表编码成功，失败由 onError 返回。Flutter适配器实现与协议见仓库examples/flutter-image-editor。

## Attributes 属性

### ImgCropper

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 打开与关闭；未传show时可通过ref.open/close控制 | `boolean` | — |
| imgSrc | 浏览器支持HTTP(S)、相对地址、同源Blob或PNG/JPEG/WebP/GIF Base64，跨域需CORS；App地址由adapter.prepare读取并规范化 | `string` | `''` |
| imgWidth | 浏览器初始宽/高，正数px或百分比；App使用最小覆盖比例初始化 | `number \| string` | — |
| imgHeight | 浏览器初始宽/高，正数px或百分比；App使用最小覆盖比例初始化 | `number \| string` | — |
| aspectRatio | 正数width:height，比例0.02–50；示例含1:1、3:2、16:9、16:10 | `string` | `'1:1'` |
| disabledRotate | 隐藏旋转按钮并阻止setRotate | `boolean` | `false` |
| exportScale | 导出像素/裁剪框CSS像素，有限正数且不超过8；结果每边1–4096、总计不超过1600万像素，超限报错 | `number` | `2` |
| maxScale | 相对当前角度最小覆盖比例的最大缩放，1–20 | `number` | `3` |
| quality | 0–1，JPEG压缩质量；PNG由浏览器无损编码 | `number` | `1` |
| fileType | png / jpg / jpeg；jpeg归一为jpg | `'png' \| 'jpg' \| 'jpeg'` | `'png'` |
| cancelButtonText | 底部操作文案 | `string` | — |
| confirmButtonText | 底部操作文案 | `string` | — |
| autoChoose | 打开且imgSrc为空时尝试打开文件选择；浏览器限制时仍可点击编辑器中的「选择图片」 | `boolean` | `false` |
| mode | 默认auto：浏览器Canvas；App使用imageEditorAdapter，native为app别名 | `'auto' \| 'browser' \| 'app' \| 'native' \| 'none'` | `'auto'` |
| adapter | adapter 配置 | `ImageEditorAdapter \| null` | — |
| rootPortal | 根部已有RootPortalHost时可启用 | `boolean` | `false` |
| topInset | 顶部保留区域及公共Overlay层级；示例按56px乘系统字号加状态栏高度预留导航区域 | `number` | `0` |
| zIndex | 顶部保留区域及公共Overlay层级；示例按56px乘系统字号加状态栏高度预留导航区域 | `number` | `1000` |
| className | 编辑器外层样式 | `string` | `''` |
| style | 编辑器外层样式 | `CSSProperties` | — |

### ImgCropperRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| show | 打开与关闭；未传show时可通过ref.open/close控制 | `boolean` | — |
| imgSrc | 浏览器支持HTTP(S)、相对地址、同源Blob或PNG/JPEG/WebP/GIF Base64，跨域需CORS；App地址由adapter.prepare读取并规范化 | `string` | `''` |
| imgWidth | 浏览器初始宽/高，正数px或百分比；App使用最小覆盖比例初始化 | `number \| string` | — |
| imgHeight | 浏览器初始宽/高，正数px或百分比；App使用最小覆盖比例初始化 | `number \| string` | — |
| aspectRatio | 正数width:height，比例0.02–50；示例含1:1、3:2、16:9、16:10 | `string` | `'1:1'` |
| disabledRotate | 隐藏旋转按钮并阻止setRotate | `boolean` | `false` |
| exportScale | 导出像素/裁剪框CSS像素，有限正数且不超过8；结果每边1–4096、总计不超过1600万像素，超限报错 | `number` | `2` |
| maxScale | 相对当前角度最小覆盖比例的最大缩放，1–20 | `number` | `3` |
| quality | 0–1，JPEG压缩质量；PNG由浏览器无损编码 | `number` | `1` |
| fileType | png / jpg / jpeg；jpeg归一为jpg | `'png' \| 'jpg' \| 'jpeg'` | `'png'` |
| cancelButtonText | 底部操作文案 | `string` | — |
| confirmButtonText | 底部操作文案 | `string` | — |
| autoChoose | 打开且imgSrc为空时尝试打开文件选择；浏览器限制时仍可点击编辑器中的「选择图片」 | `boolean` | `false` |
| mode | 默认auto：浏览器Canvas；App使用imageEditorAdapter，native为app别名 | `'auto' \| 'browser' \| 'app' \| 'native' \| 'none'` | `'auto'` |
| adapter | adapter 配置 | `ImageEditorAdapter \| null` | — |
| rootPortal | 根部已有RootPortalHost时可启用 | `boolean` | `false` |
| topInset | 顶部保留区域及公共Overlay层级；示例按56px乘系统字号加状态栏高度预留导航区域 | `number` | `0` |
| zIndex | 顶部保留区域及公共Overlay层级；示例按56px乘系统字号加状态栏高度预留导航区域 | `number` | `1000` |
| className | 编辑器外层样式 | `string` | `''` |
| style | 编辑器外层样式 | `CSSProperties` | — |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| ImgCropper.onShowChange | 打开与关闭；未传show时可通过ref.open/close控制 | (show: boolean) => void |
| ImgCropper.onConfirm | 确认选择时触发 | (result: ImgCropperResult) => void |
| ImgCropper.onCancel | 取消操作时触发 | () => void |
| ImgCropper.onImgLoaded | 对应操作发生时触发 | (event: { res: { width: number; height: number } }) => void |
| ImgCropper.onImgLoadError | 对应操作发生时触发 | (event: { err: string }) => void |
| ImgCropper.onError | 发生错误时触发 | (error: { message: string; phase?: string }) => void |
| ImgCropperRoot.onShowChange | 打开与关闭；未传show时可通过ref.open/close控制 | (show: boolean) => void |
| ImgCropperRoot.onConfirm | 确认选择时触发 | (result: ImgCropperResult) => void |
| ImgCropperRoot.onCancel | 取消操作时触发 | () => void |
| ImgCropperRoot.onImgLoaded | 对应操作发生时触发 | (event: { res: { width: number; height: number } }) => void |
| ImgCropperRoot.onImgLoadError | 对应操作发生时触发 | (event: { err: string }) => void |
| ImgCropperRoot.onError | 发生错误时触发 | (error: { message: string; phase?: string }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| ImgCropperRoot.render | 自定义区域内容 | (state: ImgCropperRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | (src?: string) => boolean |
| close | 关闭面板 | () => void |
| chooseImage | 调用实例方法 | () => boolean |
| confirm | 调用实例方法 | () => boolean |
| setRotate | 调用实例方法 | (deg: number) => boolean |
| resetImg | 调用实例方法 | () => boolean |
| revertIsAnimation | 调用实例方法 | (animation: boolean) => boolean |
| downloadResult | 调用实例方法 | (url: string) => boolean |
| revokeResult | 调用实例方法 | (url: string) => void |

## 数据类型

```tsx
export type ImageEditorAdapter = {
  prepare: (request: { uri: string }) => Promise<ImageEditorSource>;
  export: (request: ImageEditorExportRequest) => Promise<ImageEditorResult>;
  /** Release only adapter-owned temporary files. Confirmed results belong to the caller. */
  release?: (uri: string) => void | Promise<void>;
  /** Optional system picker; null means the user cancelled. */
  chooseImage?: () => Promise<string | null>;
};

export type ImgCropperResult = {
  tempFilePath: string;
  width: number;
  height: number;
  fileType: 'png' | 'jpg';
};

export type ImgCropperRootState = NonNullable<
  ReturnType<typeof useImgCropperController>
>;
```

## 主题定制

页面主题可通过 [ConfigProvider 全局配置](config-provider.md) 统一设置。局部外观使用本组件属性表中的颜色、尺寸及自定义类名调整。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  {/* 页面内容 */}
</ConfigProvider>
```

## 源代码

[ImgCropper 组件源码](./sources/img-cropper/ImgCropper.tsx.txt) · [ImgCropperRoot 组件源码](./sources/img-cropper/ImgCropper.tsx.txt) · [示例源码](./sources/img-cropper/demo.tsx.txt) · [文档源码](./sources/img-cropper/docs.md.txt)
