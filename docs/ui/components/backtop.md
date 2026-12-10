# Backtop 回到顶部

回到顶部按钮根据滚动距离显示，点击后将滚动请求交给页面处理。用 `effect="glass"` 可为悬浮按钮启用玻璃背板。

```tsx
import { Backtop } from '@daisu-ui/ui';
import { BacktopRoot, BacktopPosition, BacktopFrame, BacktopContent, BacktopText } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 与滚动容器组合

将滚动距离传入 `scrollTop`，通过 `onBacktop` 处理回到顶部的滚动请求。

```tsx
import { useState } from '@lynx-js/react';

const [scrollTop, setScrollTop] = useState(0);

const [target, setTarget] = useState(0);

<scroll-view
  scroll-y
  style={{ height: '400px' }}
  scroll-top={target}
  bindscroll={(event) => {
    'background only';
    setScrollTop(event.detail.scrollTop);
  }}
>
  <view style={{ height: '1200px' }}>
    <text>滚动内容</text>
  </view>
</scroll-view>
<Backtop
  scrollTop={scrollTop}
  onBacktop={() => {
    'background only';
    setTarget(target === 0 ? 0.01 : 0);
  }}
/>
```

## 组件样式

### 方形与文案

设置 `shape="square"` 使用方形按钮，通过 `text` 设置文字。

```tsx
<Backtop
  scrollTop={500}
  shape="square"
  text="顶部"
  onBacktop={(request) => {
    'background only';
    console.log(request);
  }}
/>
```

## Attributes 属性

### Backtop

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| scrollTop | 外部 scroll-view/List 的滚动距离 | `number` | 必填 |
| top | 严格大于此距离显示 | `number` | `300` |
| duration | 传给滚动控制器的毫秒数，负值取0、无效数回退100 | `number` | `100` |
| zIndex | 定位层级 | `number` | `10` |
| bottom | 距视口底部、右侧的px距离 | `number` | `100` |
| right | 距视口底部、右侧的px距离 | `number` | `20` |
| shape | 48×48按钮，圆形或4px圆角方形 | `'circle' \| 'square'` | `'circle'` |
| text | 默认图标下的10px文字 | `string` | — |
| iconStyle | 图标容器样式；color会传给原版SVG图标 | `CSSProperties` | — |
| children | 完全替换默认图标与文字 | `ReactNode` | — |
| className | 按钮样式 | `string` | `''` |
| style | 按钮样式 | `CSSProperties` | — |

### BacktopRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| scrollTop | 外部 scroll-view/List 的滚动距离 | `number` | 必填 |
| top | 严格大于此距离显示 | `number` | `300` |
| duration | 传给滚动控制器的毫秒数，负值取0、无效数回退100 | `number` | `100` |
| zIndex | 定位层级 | `number` | `10` |
| bottom | 距视口底部、右侧的px距离 | `number` | `100` |
| right | 距视口底部、右侧的px距离 | `number` | `20` |
| shape | 48×48按钮，圆形或4px圆角方形 | `'circle' \| 'square'` | `'circle'` |
| text | 默认图标下的10px文字 | `string` | — |
| iconStyle | 图标容器样式；color会传给原版SVG图标 | `CSSProperties` | — |
| children | 完全替换默认图标与文字 | `ReactNode` | — |
| className | 按钮样式 | `string` | `''` |
| style | 按钮样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| BacktopPosition | ViewPartProps |
| BacktopFrame | ViewPartProps |
| BacktopContent | ViewPartProps |
| BacktopText | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Backtop.onBacktop | 请求所属滚动容器回到顶部；接收目标时长 | (request: BacktopRequest) => void |
| BacktopRoot.onBacktop | 请求所属滚动容器回到顶部；接收目标时长 | (request: BacktopRequest) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Backtop.children | 完全替换默认图标与文字 | ReactNode |
| BacktopRoot.children | 完全替换默认图标与文字 | ReactNode |
| BacktopRoot.render | 自定义区域内容 | (state: BacktopRootState) => ReactNode |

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

export type BacktopRequest = { duration: number };

export type BacktopRootState = NonNullable<
  ReturnType<typeof useBacktopController>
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
| `--cso-ui-font-10` | 共享主题 |
| `--cso-ui-length-14` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Backtop 组件源码](./sources/backtop/Backtop.tsx.txt) · [BacktopRoot 组件源码](./sources/backtop/Backtop.tsx.txt) · [BacktopPosition 组件源码](./sources/backtop/Backtop.tsx.txt) · [BacktopFrame 组件源码](./sources/backtop/Backtop.tsx.txt) · [BacktopContent 组件源码](./sources/backtop/Backtop.tsx.txt) · [BacktopText 组件源码](./sources/backtop/Backtop.tsx.txt) · [示例源码](./sources/backtop/demo.tsx.txt) · [文档源码](./sources/backtop/docs.md.txt)
