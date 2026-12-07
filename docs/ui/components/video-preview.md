# VideoPreview 视频预览

视频预览在弹层内复用 Video，默认自动选择浏览器或已声明的原生播放器，支持独立实例、全屏选项和打开、关闭、错误事件。

```tsx
import { VideoPreview } from '@daisu-ui/ui';
import { VideoPreviewRoot, VideoPreviewStage } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 预览视频

将 `useVideoPreview()` 返回的 `props` 绑定到 `VideoPreview`，在浏览器模式下通过 `previewVideo()` 传入视频 `url`。

```tsx
import { useVideoPreview, Button } from '@daisu-ui/ui';

const preview = useVideoPreview();

<Button
  label="播放视频"
  onTap={() => {
    'background only';
    preview.previewVideo({ url: 'https://example.com/movie.mp4' });
  }}
/>
<VideoPreview {...preview.props} />
```

## 组件样式

### 全屏预览

调用 `previewVideo()` 时设置 `fullScreen` 使用全屏预览。

```tsx
const preview = useVideoPreview();

<Button
  label="全屏播放"
  onTap={() => {
    'background only';
    preview.previewVideo({
      url: 'https://example.com/movie.mp4',
      fullScreen: true,
    });
  }}
/>
<VideoPreview {...preview.props} />
```

## 平台与资源说明

内部复用 Video，默认 mode=auto。SystemInfo.platform 为 web/web-ssr 时使用 HTML5 video；原生须先注册 daisu-video 并在 initData.nativeElements 声明实际能力，缺失能力时拒绝打开。H5 宿主仍需在挂载 lynx-view 前注册 daisu-ui/web。mediaMode 是兼容旧调用的别名，建议使用 mode；显式 mode 优先。默认不自动播放，浏览器支持 poster/title/Escape，退出原生全屏时优先由浏览器处理。关闭、换源或卸载释放媒体资源；各 hook 实例独立。真实 Android/iOS 播放与生命周期仍待设备验收。

## Attributes 属性

### VideoPreview

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| url | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| poster | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| title | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| buttonEffect | buttonEffect 配置 | `ButtonEffect` | — |
| buttonGlass | buttonGlass 配置 | `ButtonGlassOptions` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| zIndex | 公共Overlay层级 | `number` | — |
| fullScreen | 播放区域填满预览层；默认区域高度248px；HTML5控件仍可进入浏览器原生全屏 | `boolean` | — |
| closePosition | left-top / right-top；默认 right-top，按钮40px，距顶部及对应侧边16px | `'left-top' \| 'right-top'` | — |
| show | 可选受控显示；hook提供同一组合 | `boolean` | — |
| options | 选项配置 | `VideoPreviewOptions` | — |
| requestKey | 重复请求标识，变化时重置当前展示 | `number` | `0` |
| mode | 展示或格式化模式 | `ElementMode` | — |
| mediaMode | browser 开启已经注册的浏览器播放器；Flutter暂无后端 | `'browser' \| 'none'` | — |
| rootPortal | 使用时根部须已放置RootPortalHost | `boolean` | `false` |
| duration | 公共Overlay淡入淡出毫秒数 | `number` | `300` |
| className | 根层样式 | `string` | `''` |
| style | 根层样式 | `CSSProperties` | — |

### VideoPreviewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| url | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| poster | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| title | 视频、封面与标题；支持HTTP(S)和相对地址，不执行脚本/data/file地址 | `string` | — |
| buttonEffect | buttonEffect 配置 | `ButtonEffect` | — |
| buttonGlass | buttonGlass 配置 | `ButtonGlassOptions` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| zIndex | 公共Overlay层级 | `number` | — |
| fullScreen | 播放区域填满预览层；默认区域高度248px；HTML5控件仍可进入浏览器原生全屏 | `boolean` | — |
| closePosition | left-top / right-top；默认 right-top，按钮40px，距顶部及对应侧边16px | `'left-top' \| 'right-top'` | — |
| show | 可选受控显示；hook提供同一组合 | `boolean` | — |
| options | 选项配置 | `VideoPreviewOptions` | — |
| requestKey | 重复请求标识，变化时重置当前展示 | `number` | `0` |
| mode | 展示或格式化模式 | `ElementMode` | — |
| mediaMode | browser 开启已经注册的浏览器播放器；Flutter暂无后端 | `'browser' \| 'none'` | — |
| rootPortal | 使用时根部须已放置RootPortalHost | `boolean` | `false` |
| duration | 公共Overlay淡入淡出毫秒数 | `number` | `300` |
| className | 根层样式 | `string` | `''` |
| style | 根层样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| VideoPreviewStage | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| VideoPreview.onOpen | 层实际打开和关闭时各触发一次；重复关闭不重复回调 | () => void |
| VideoPreview.onClose | 层实际打开和关闭时各触发一次；重复关闭不重复回调 | () => void |
| VideoPreview.onShowChange | 可选受控显示；hook提供同一组合 | (show: boolean) => void |
| VideoPreview.onError | {src,message}，实际资源加载/播放失败及不支持的调用 | (error: { src: string; message: string }) => void |
| VideoPreviewRoot.onOpen | 层实际打开和关闭时各触发一次；重复关闭不重复回调 | () => void |
| VideoPreviewRoot.onClose | 层实际打开和关闭时各触发一次；重复关闭不重复回调 | () => void |
| VideoPreviewRoot.onShowChange | 可选受控显示；hook提供同一组合 | (show: boolean) => void |
| VideoPreviewRoot.onError | {src,message}，实际资源加载/播放失败及不支持的调用 | (error: { src: string; message: string }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| VideoPreviewRoot.render | 自定义区域内容 | (state: VideoPreviewRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | (video: VideoPreviewOptions) => boolean |
| close | 关闭面板 | () => void |

## 数据类型

```tsx
export type ButtonEffect = 'default' | 'glass';

export type ButtonGlassOptions = {
  /** Blur strength in CSS px; defaults to 16. */
  blurRadius?: number;
  /** Native glass material, when available. Defaults to regular. */
  style?: 'regular' | 'clear';
  /** Native glass touch highlighting. Off by default; does not disable control taps. */
  interactive?: boolean;
  /** Android backdrop capture. Keep true for moving backgrounds; false stops automatic sampling. */
  autoUpdate?: boolean;
  /** Omitted colors follow the current theme. */
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
};

export type VideoPreviewOptions = PreviewVideo & {
  buttonEffect?: ButtonEffect;
  buttonGlass?: ButtonGlassOptions;
  closeIconColor?: string;
  zIndex?: number;
  fullScreen?: boolean;
  closePosition?: 'left-top' | 'right-top';
  onOpen?: () => void;
  onClose?: () => void;
};

export type VideoPreviewRootState = NonNullable<
  ReturnType<typeof useVideoPreviewController>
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

### CSS 变量

以下变量可通过 ConfigProvider 的 themeVars 覆盖，未设置时使用当前主题与组件的默认样式。

| 变量 | 作用范围 |
| --- | --- |
| `--cso-ui-video-preview-bg` | 当前组件 |
| `--cso-ui-video-preview-video-height` | 当前组件 |

## 源代码

[VideoPreview 组件源码](./sources/video-preview/VideoPreview.tsx.txt) · [VideoPreviewRoot 组件源码](./sources/video-preview/VideoPreview.tsx.txt) · [VideoPreviewStage 组件源码](./sources/video-preview/VideoPreview.tsx.txt) · [示例源码](./sources/video-preview/demo.tsx.txt) · [文档源码](./sources/video-preview/docs.md.txt)
