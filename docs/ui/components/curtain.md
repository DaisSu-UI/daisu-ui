# Curtain 幕帘

幕帘用于展示活动图片或重要公告，支持关闭按钮、自定义位置和背景遮罩。

```tsx
import { Curtain } from '@daisu-ui/ui';
import { CurtainRoot, CurtainContent, CurtainImage } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 展示活动

通过 `value` 和 `onChange` 控制幕帘显示，通过 `src` 指定活动图片。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [show, setShow] = useState(false);

<Button
  label="打开活动"
  onTap={() => {
    'background only';
    setShow(true);
  }}
/>
<Curtain
  value={show}
  onChange={setShow}
  src="https://example.com/banner.jpg"
/>
```

## 组件样式

### 关闭按钮位置

通过 `closePosition` 设置关闭按钮位置，例如 `top-right` 表示右上方。

```tsx
<Curtain
  value={false}
  src="https://example.com/banner.jpg"
  closePosition="top-right"
/>
```

## Attributes 属性

### Curtain

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| closeIconColor | closeIconColor 配置 | `string` | — |
| closeButtonEffect | 关闭按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | — |
| closeButtonGlass | closeButtonGlass 配置 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `boolean` | 必填 |
| src | 图片或媒体地址 | `string` | 必填 |
| width | 宽度 | `number` | — |
| to | 跳转目标地址 | `string` | — |
| closePosition | 关闭按钮位置 | `CurtainClosePosition` | `'inset'` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `false` |
| closeOnClick | 点击内容是否关闭 | `boolean` | `true` |
| zIndex | 浮层层级 | `number` | `10` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| customCloseClass | 关闭按钮类名 | `string` | `''` |
| customCloseStyle | 关闭按钮样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### CurtainRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| closeIconColor | closeIconColor 配置 | `string` | — |
| closeButtonEffect | 关闭按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | — |
| closeButtonGlass | closeButtonGlass 配置 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `boolean` | 必填 |
| src | 图片或媒体地址 | `string` | 必填 |
| width | 宽度 | `number` | — |
| to | 跳转目标地址 | `string` | — |
| closePosition | 关闭按钮位置 | `CurtainClosePosition` | `'inset'` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `false` |
| closeOnClick | 点击内容是否关闭 | `boolean` | `true` |
| zIndex | 浮层层级 | `number` | `10` |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| customCloseClass | 关闭按钮类名 | `string` | `''` |
| customCloseStyle | 关闭按钮样式 | `CSSProperties` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CurtainContent | ViewPartProps |
| CurtainImage | ImagePartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Curtain.onAfterLeave | 离开动画完成时触发 | () => void |
| Curtain.onBeforeEnter | 进入动画开始前触发 | () => void |
| Curtain.onEnter | 进入动画开始时触发 | () => void |
| Curtain.onAfterEnter | 进入动画完成时触发 | () => void |
| Curtain.onBeforeLeave | 离开动画开始前触发 | () => void |
| Curtain.onLeave | 离开动画开始时触发 | () => void |
| Curtain.onChange | 值发生变化时触发 | (value: boolean) => void |
| Curtain.onNavigate | 对应操作发生时触发 | (url: string) => void |
| Curtain.onClick | 点击时触发 | () => void |
| Curtain.onClose | 关闭时触发 | (reason: 'close' \| 'modal' \| 'image') => void |
| Curtain.onClickModal | 点击遮罩时触发 | () => void |
| Curtain.onClosed | 对应操作发生时触发 | () => void |
| Curtain.onLoad | 对应操作发生时触发 | (event: BaseEvent<'load', ImageLoadEvent>) => void |
| Curtain.onError | 发生错误时触发 | (event: BaseEvent<'error', ImageErrorEvent>) => void |
| CurtainRoot.onAfterLeave | 离开动画完成时触发 | () => void |
| CurtainRoot.onBeforeEnter | 进入动画开始前触发 | () => void |
| CurtainRoot.onEnter | 进入动画开始时触发 | () => void |
| CurtainRoot.onAfterEnter | 进入动画完成时触发 | () => void |
| CurtainRoot.onBeforeLeave | 离开动画开始前触发 | () => void |
| CurtainRoot.onLeave | 离开动画开始时触发 | () => void |
| CurtainRoot.onChange | 值发生变化时触发 | (value: boolean) => void |
| CurtainRoot.onNavigate | 对应操作发生时触发 | (url: string) => void |
| CurtainRoot.onClick | 点击时触发 | () => void |
| CurtainRoot.onClose | 关闭时触发 | (reason: 'close' \| 'modal' \| 'image') => void |
| CurtainRoot.onClickModal | 点击遮罩时触发 | () => void |
| CurtainRoot.onClosed | 对应操作发生时触发 | () => void |
| CurtainRoot.onLoad | 对应操作发生时触发 | (event: BaseEvent<'load', ImageLoadEvent>) => void |
| CurtainRoot.onError | 发生错误时触发 | (event: BaseEvent<'error', ImageErrorEvent>) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Curtain.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| CurtainRoot.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| CurtainRoot.render | 自定义区域内容 | (state: CurtainRootState) => ReactNode |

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

export type CurtainClosePosition =
  | 'inset'
  | 'top'
  | 'bottom'
  | 'top-left'
  | 'top-right'
  | 'bottom-left'
  | 'bottom-right';

export type CurtainRootState = NonNullable<
  ReturnType<typeof useCurtainController>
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
| `--cso-ui-curtain-radius` | 当前组件 |

## 源代码

[Curtain 组件源码](./sources/curtain/Curtain.tsx.txt) · [CurtainRoot 组件源码](./sources/curtain/Curtain.tsx.txt) · [CurtainContent 组件源码](./sources/curtain/Curtain.tsx.txt) · [CurtainImage 组件源码](./sources/curtain/Curtain.tsx.txt) · [示例源码](./sources/curtain/demo.tsx.txt) · [文档源码](./sources/curtain/docs.md.txt)
