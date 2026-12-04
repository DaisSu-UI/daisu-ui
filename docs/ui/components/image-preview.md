# ImagePreview 图片预览

图片预览用于全屏查看图片组，支持双指/双击缩放、放大后拖动、下拉关闭、分页、长按保存与自定义内容。

```tsx
import { ImagePreview } from '@daisu-ui/ui';
import { ImagePreviewRoot, ImagePreviewItem, ImagePreviewCustomIndicator, ImagePreviewIndex, ImagePreviewCustomClose, ImagePreviewContent } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 打开预览

将 `useImagePreview()` 返回的 `props` 绑定到 `ImagePreview`，调用 `previewImage()` 并传入 `images` 打开预览。

```tsx
import { useImagePreview, Button } from '@daisu-ui/ui';

const preview = useImagePreview();

<Button
  label="预览图片"
  onTap={() => {
    'background only';
    preview.previewImage({ images: ['https://example.com/photo.jpg'] });
  }}
/>
<ImagePreview {...preview.props} />
```

## 内容形态

### 多张图片

通过 `images` 设置图片组，通过 `startPosition` 指定初始显示的图片索引。

```tsx
const preview = useImagePreview();

<Button
  label="查看相册"
  onTap={() => {
    'background only';
    preview.previewImage({
      images: ['https://example.com/a.jpg', 'https://example.com/b.jpg'],
      startPosition: 1,
    });
  }}
/>
<ImagePreview {...preview.props} />
```

## 手势与安全区

### 缩放、拖动和手势关闭

默认支持双指缩放（1–3 倍）、双击放大/还原；放大后单指拖动受图片真实边界约束，恢复原始倍率后左右滑动切图。原始倍率下向下拖动超过阈值后关闭，距离不足或 touchcancel 回弹；多指操作后抬起一指不会误触关闭或点击。zoomable=false 禁用双指和双击缩放；swipeToClose=false 仅关闭下拉退出。点击关闭在可双击时延后280ms辨别双击，closeOnClick=false不影响双击或手势关闭。statusBarHeight 传入预览视口实际被状态栏覆盖的逻辑像素；已由宿主避开的区域传0，避免重复累加。未显式传入时使用 ConfigProvider.themeVars['--cso-ui-safe-area-top']，缺省回退environment.statusBarHeight，再回退0px；关闭按钮、自定义关闭插槽及页码统一额外留16px。库不猜测业务宿主字段，宿主负责更新旋转后的安全区。根Portal同样遵守该值。共享转场从缩放/下拉后的当前图片几何衔接返回；取消、关闭和卸载清理计时器与手势，隐藏遮罩不保留原生滑动拦截。

```tsx
const preview = useImagePreview();

<Button
  label="查看可缩放图片"
  onTap={() => {
    'background only';
    preview.previewImage(['https://example.com/photo.jpg']);
  }}
/>
<ImagePreview
  {...preview.props}
  zoomable
  maxScale={3}
  doubleTapScale={2}
  swipeToClose
  statusBarHeight={48}
/>
```

## 动画效果

### 缩略图共享转场

sharedTransition 可选开启缩略图到完整图片的展开与返回，默认保持淡入淡出。getSource(index) 返回当前相册索引对应、仍挂载在同一 LynxView 内的缩略图 NodesRef；切换图片后按当前索引重新测量返回位置，图片数组和节点索引必须一致。sourceRadius 默认4px；duration 为毫秒，可传数值或 {enter,leave}，默认360/280；easing 沿用 SharedTransitionEasingConfig，可分别配置进出曲线。源节点缺失、超出预览视口、测量失败或图片加载失败/超时会回退淡入淡出；遵循 ConfigProvider.motion 的禁用和 reducedMotion 配置。开启 rootPortal 需已有 RootPortalHost；缩略图保留挂载，不在业务复制动画内核。

```tsx
import { useRef } from '@lynx-js/react';

import type { ImagePreviewSharedTransition } from '@daisu-ui/ui';

const preview = useImagePreview();

const source =
  useRef<ReturnType<ImagePreviewSharedTransition['getSource']>>(null);

<view
  ref={(node) => {
    'background only';
    source.current = node;
  }}
  style={{ width: '88px', height: '88px' }}
  bindtap={() => {
    'background only';
    preview.previewImage(['https://example.com/photo.jpg']);
  }}
>
  <image
    src="https://example.com/photo.jpg"
    mode="aspectFill"
    style={{ width: '100%', height: '100%' }}
  />
</view>
<ImagePreview
  {...preview.props}
  rootPortal
  sharedTransition={{
    getSource: () => source.current,
    sourceRadius: 4,
    duration: { enter: 360, leave: 280 },
  }}
/>
```

## 宿主能力

### 注入保存适配器（模拟）

此例仅展示协议，不写入相册。真实适配器实现 ImageSaveAdapter.save({url,index})，在后台线程调用现有宿主保存能力，返回明确的 ImageSaveResult.status。UI 处理长按 ActionSheet、保存中防重和结果 Toast。saved 仅用于已完成写入；浏览器只能确认发起下载时返回 download-started。权限检查、申请及系统设置由宿主负责，不在 UI 库内调用 Flutter 或 NativeModules。未配置适配器不显示默认菜单；saveable=false 或 saveAdapter=null 可禁用，onLongPress 仍正常触发。局部 saveAdapter 覆盖全局注入；同一约定支持受控、hook 与 ref。适配器使用模块常量或 useMemo 保持引用稳定。结果状态为 saved / download-started / permission-denied / download-failed / save-failed / unsupported / invalid-source / busy；旧接口的 true 或空返回值按失败处理。onSaveMenuChange(show) 和 ref.closeSaveMenu():boolean 可让返回键先关菜单；ref.close() 始终关闭整个预览。关闭菜单不取消正在进行的保存，预览关闭或重开后旧结果不会回调或弹提示。

```tsx
import { ConfigProvider } from '@daisu-ui/ui';

import { useMemo } from '@lynx-js/react';

import type { ImageSaveAdapter } from '@daisu-ui/ui';

const preview = useImagePreview();

const adapter = useMemo<ImageSaveAdapter>(
  () => ({
    save: async () => {
      'background only';
      return { status: 'unsupported' };
    },
  }),
  [],
);

<ConfigProvider imageSaveAdapter={adapter}>
  <Button
    label="预览后长按（模拟）"
    onTap={() => {
      'background only';
      preview.previewImage(['https://example.com/photo.jpg']);
    }}
  />
  <ImagePreview
    {...preview.props}
    onSaveResult={(event) => {
      'background only';
      console.log(event.url, event.result.status);
    }}
  />
</ConfigProvider>
```

## Attributes 属性

### ImagePreview

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| zoomable | 双指与双击缩放，默认 true。 | `boolean` | — |
| maxScale | 相对等比完整图片的最大倍率，默认 3，范围 1–20。 | `number` | — |
| doubleTapScale | 双击放大倍率，默认 2，不超过 maxScale。 | `number` | — |
| swipeToClose | 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 | `boolean` | — |
| statusBarHeight | 预览视口内被状态栏占用的高度（逻辑 px）；不包含已由宿主避开的区域。 | `number` | — |
| sharedTransition | Optional thumbnail → fitted full image transition; missing/offscreen sources fade. | `ImagePreviewSharedTransition` | — |
| buttonEffect | buttonEffect 配置 | `ButtonEffect` | — |
| buttonGlass | buttonGlass 配置 | `ButtonGlassOptions` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| images | 预览图片地址列表 | `readonly string[]` | — |
| startPosition | 预览初始索引 | `number` | — |
| showIndex | 是否显示当前索引 | `boolean` | — |
| loop | 是否循环切换 | `boolean` | — |
| closeable | 是否展示关闭入口 | `boolean` | — |
| closeIcon | 关闭图标 | `string` | — |
| closeIconPosition | 关闭图标位置 | `'top-left' \| 'top-right'` | — |
| closeOnClick | 点击内容是否关闭 | `boolean` | — |
| zIndex | 浮层层级 | `number` | — |
| saveable | 是否启用默认长按保存菜单；还需提供适配器 | `boolean` | — |
| saveAdapter | 覆盖全局图片保存适配器；undefined 继承，null 禁用 | `ImageSaveAdapter \| null` | — |
| show | 是否显示 | `boolean` | — |
| options | 选项配置 | `ImagePreviewOptions` | — |
| requestKey | 重复请求标识，变化时重置当前展示 | `number` | `0` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### ImagePreviewRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| zoomable | 双指与双击缩放，默认 true。 | `boolean` | — |
| maxScale | 相对等比完整图片的最大倍率，默认 3，范围 1–20。 | `number` | — |
| doubleTapScale | 双击放大倍率，默认 2，不超过 maxScale。 | `number` | — |
| swipeToClose | 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 | `boolean` | — |
| statusBarHeight | 预览视口内被状态栏占用的高度（逻辑 px）；不包含已由宿主避开的区域。 | `number` | — |
| sharedTransition | Optional thumbnail → fitted full image transition; missing/offscreen sources fade. | `ImagePreviewSharedTransition` | — |
| buttonEffect | buttonEffect 配置 | `ButtonEffect` | — |
| buttonGlass | buttonGlass 配置 | `ButtonGlassOptions` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| images | 预览图片地址列表 | `readonly string[]` | — |
| startPosition | 预览初始索引 | `number` | — |
| showIndex | 是否显示当前索引 | `boolean` | — |
| loop | 是否循环切换 | `boolean` | — |
| closeable | 是否展示关闭入口 | `boolean` | — |
| closeIcon | 关闭图标 | `string` | — |
| closeIconPosition | 关闭图标位置 | `'top-left' \| 'top-right'` | — |
| closeOnClick | 点击内容是否关闭 | `boolean` | — |
| zIndex | 浮层层级 | `number` | — |
| saveable | 是否启用默认长按保存菜单；还需提供适配器 | `boolean` | — |
| saveAdapter | 覆盖全局图片保存适配器；undefined 继承，null 禁用 | `ImageSaveAdapter \| null` | — |
| show | 是否显示 | `boolean` | — |
| options | 选项配置 | `ImagePreviewOptions` | — |
| requestKey | 重复请求标识，变化时重置当前展示 | `number` | `0` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | `300` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| ImagePreviewItem | ViewPartProps |
| ImagePreviewCustomIndicator | ViewPartProps |
| ImagePreviewIndex | TextPartProps |
| ImagePreviewCustomClose | ViewPartProps |
| ImagePreviewContent | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| ImagePreview.onOpen | 打开时触发 | () => void |
| ImagePreview.onClose | 关闭时触发 | () => void |
| ImagePreview.onChange | 值发生变化时触发 | (index: number) => void |
| ImagePreview.onClick | 点击时触发 | (index: number) => void |
| ImagePreview.onLongPress | 对应操作发生时触发 | (index: number) => void |
| ImagePreview.onSaveResult | 有效预览会话的保存结果，含图片地址、索引及状态 | (event: ImageSaveResultEvent) => void |
| ImagePreview.onSaveMenuChange | 默认保存菜单显隐变化，用于协调宿主返回键 | (show: boolean) => void |
| ImagePreview.onShowChange | 显示状态变化时触发 | (show: boolean) => void |
| ImagePreviewRoot.onOpen | 打开时触发 | () => void |
| ImagePreviewRoot.onClose | 关闭时触发 | () => void |
| ImagePreviewRoot.onChange | 值发生变化时触发 | (index: number) => void |
| ImagePreviewRoot.onClick | 点击时触发 | (index: number) => void |
| ImagePreviewRoot.onLongPress | 对应操作发生时触发 | (index: number) => void |
| ImagePreviewRoot.onSaveResult | 有效预览会话的保存结果，含图片地址、索引及状态 | (event: ImageSaveResultEvent) => void |
| ImagePreviewRoot.onSaveMenuChange | 默认保存菜单显隐变化，用于协调宿主返回键 | (show: boolean) => void |
| ImagePreviewRoot.onShowChange | 显示状态变化时触发 | (show: boolean) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| ImagePreview.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| ImagePreview.renderIndicator | 自定义区域内容 | (info: { current: number; total: number }) => ReactNode |
| ImagePreview.renderContent | 自定义内容 | (info: ImagePreviewSlot) => ReactNode |
| ImagePreviewRoot.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| ImagePreviewRoot.renderIndicator | 自定义区域内容 | (info: { current: number; total: number }) => ReactNode |
| ImagePreviewRoot.renderContent | 自定义内容 | (info: ImagePreviewSlot) => ReactNode |
| ImagePreviewRoot.render | 自定义区域内容 | (state: ImagePreviewRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | (input?: readonly string[] \| ImagePreviewOptions) => void |
| close | 关闭面板 | () => void |
| setActive | 调用实例方法 | (index: number) => void |
| closeSaveMenu | 返回是否关闭了保存菜单；不会取消已提交的宿主写入。 | () => boolean |

## 数据类型

```tsx
export type ImagePreviewSharedTransition = {
  /** Current gallery index → mounted thumbnail. Never return a node from another LynxView. */
  getSource: (index: number) => NodesRef | null | undefined;
  sourceRadius?: number;
  duration?: number | { enter: number; leave: number };
  easing?: SharedTransitionEasingConfig;
};

export type ButtonEffect = 'default' | 'glass';

export type ButtonGlassOptions = {
  /** Blur strength in CSS px; defaults to 16. */
  blurRadius?: number;
  /** Native glass material, when available. Defaults to regular. */
  style?: 'regular' | 'clear';
  interactive?: boolean;
  /** Android backdrop capture. Keep true for moving backgrounds; false stops automatic sampling. */
  autoUpdate?: boolean;
  /** Omitted colors follow the current theme. */
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
};

export type ImageSaveAdapter = {
  /** 仅在用户点击保存后从后台线程调用；saved 必须代表已完成写入。 */
  save: (
    request: ImageSaveRequest,
  ) => ImageSaveResult | Promise<ImageSaveResult>;
};

export type ImageSaveResultEvent = ImageSaveRequest & {
  result: ImageSaveResult;
};

export type ImagePreviewOptions = {
  /** 双指与双击缩放，默认 true。 */
  zoomable?: boolean;
  /** 相对等比完整图片的最大倍率，默认 3，范围 1–20。 */
  maxScale?: number;
  /** 双击放大倍率，默认 2，不超过 maxScale。 */
  doubleTapScale?: number;
  /** 原始倍率下向下拖动关闭，默认 true；放大时仅移动图片。 */
  swipeToClose?: boolean;
  /** 预览视口内被状态栏占用的高度（逻辑 px）；不包含已由宿主避开的区域。 */
  statusBarHeight?: number;
  /** Optional thumbnail → fitted full image transition; missing/offscreen sources fade. */
  sharedTransition?: ImagePreviewSharedTransition;
  buttonEffect?: ButtonEffect;
  buttonGlass?: ButtonGlassOptions;
  closeIconColor?: string;
  images?: readonly string[];
  startPosition?: number;
  showIndex?: boolean;
  loop?: boolean;
  closeable?: boolean;
  closeIcon?: string;
  closeIconPosition?: 'top-left' | 'top-right';
  closeOnClick?: boolean;
  zIndex?: number;
  onOpen?: () => void;
  onClose?: () => void;
  onChange?: (index: number) => void;
  onClick?: (index: number) => void;
  onLongPress?: (index: number) => void;
  /** 默认 true；仅配置保存适配器后，长按才显示保存菜单。 */
  saveable?: boolean;
  /** 覆盖 ConfigProvider.imageSaveAdapter；null 禁用，undefined 继承。 */
  saveAdapter?: ImageSaveAdapter | null;
  onSaveResult?: (event: ImageSaveResultEvent) => void;
  /** 宿主可据此协调返回键：先关闭菜单，再关闭预览。 */
  onSaveMenuChange?: (show: boolean) => void;
};

export type ImagePreviewSlot = {
  current: number;
  total: number;
  images: readonly string[];
  close: () => void;
};

export type ImagePreviewRootState = NonNullable<
  ReturnType<typeof useImagePreviewController>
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
| `--cso-ui-font-18` | 共享主题 |
| `--cso-ui-image-preview-bg` | 当前组件 |
| `--cso-ui-length-40` | 共享主题 |

## 源代码

[ImagePreview 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewRoot 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewItem 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewCustomIndicator 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewIndex 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewCustomClose 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [ImagePreviewContent 组件源码](./sources/image-preview/ImagePreview.tsx.txt) · [示例源码](./sources/image-preview/demo.tsx.txt) · [文档源码](./sources/image-preview/docs.md.txt)
