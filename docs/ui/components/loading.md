# Loading 加载指示器

加载指示器用于告知用户正在处理任务，支持圆环、旋转线条、圆点和波浪样式。

```tsx
import { Loading } from '@daisu-ui/ui';
import { LoadingRoot, LoadingFrame, LoadingSpinner, LoadingCircle, LoadingInner, LoadingSpoke, LoadingSpokeTip, LoadingDot, LoadingWaveBar, LoadingWaveInner, LoadingLabel, LoadingLabelView } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 加载动画

通过 `type` 设置动画，支持 `circular`、`spinner`、`dots` 和 `wave`。

```tsx
<Loading type="circular" />
<Loading type="spinner" />
<Loading type="dots" />
<Loading type="wave" />
```

## 组件样式

### 颜色与尺寸

通过 `color` 设置颜色，通过 `size` 设置尺寸。

```tsx
<Loading color="#12b886" size={32} />
```

## 内容形态

### 加载文案

通过 `text` 设置加载文案，设置 `direction="horizontal"` 使用横向排列。

```tsx
<Loading text="加载中" />
<Loading text="加载中" direction="horizontal" />
```

## 布局对齐

### 跟随父容器居中

Loading 的 align-self 默认 auto，跟随父容器的 align-items，不强制靠左；水平居中由父容器 alignItems:center 决定，垂直居中需要父容器有确定高度并设置 justifyContent:center。父容器使用 stretch 时，Loading 外层可能占满交叉轴，图形和文案仍按自身尺寸居中；确需保持靠左、靠右或独立尺寸时，可通过 style.alignSelf 或 className 明确设置。按钮、上传、列表尾部、Toast 和选择弹层继续由各自容器控制布局。

```tsx
<view
  style={{
    height: '160px',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    justifyContent: 'center',
  }}
>
  <Loading size={32} />
</view>
```

## Attributes 属性

### Loading

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| type | 渐变圆环、十二条旋转指示器、三圆点和四柱波形 | `LoadingType` | `'circular'` |
| color | 动画及默认文字色；圆环SVG使用字面颜色，不使用CSS变量或currentColor | `string` | `'var(--cso-ui-primary)'` |
| size | 非负数、数字字符串、px/rpx/rem/vw/vh；非法值回退28px，rpx按750设计宽换算vw | `LoadingSize` | `28` |
| text | 加载文字；children优先 | `string` | — |
| label | 旧文字别名，优先级children、text、label；使用label且未指定direction时保留水平排列、8px间距及原13px文字 | `string` | — |
| children | 文字或自定义内容；自定义内容自行使用text包裹文字 | `ReactNode` | — |
| direction | 指示器与文字方向，间隔6px | `'vertical' \| 'horizontal'` | — |
| className | 根样式；动画颜色通过color设置 | `string` | `''` |
| spinnerClassName | 动画容器样式类 | `string` | `''` |
| style | 根样式；动画颜色通过color设置 | `CSSProperties` | — |

### LoadingRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| type | 渐变圆环、十二条旋转指示器、三圆点和四柱波形 | `LoadingType` | `'circular'` |
| color | 动画及默认文字色；圆环SVG使用字面颜色，不使用CSS变量或currentColor | `string` | `'var(--cso-ui-primary)'` |
| size | 非负数、数字字符串、px/rpx/rem/vw/vh；非法值回退28px，rpx按750设计宽换算vw | `LoadingSize` | `28` |
| text | 加载文字；children优先 | `string` | — |
| label | 旧文字别名，优先级children、text、label；使用label且未指定direction时保留水平排列、8px间距及原13px文字 | `string` | — |
| children | 文字或自定义内容；自定义内容自行使用text包裹文字 | `ReactNode` | — |
| direction | 指示器与文字方向，间隔6px | `'vertical' \| 'horizontal'` | — |
| className | 根样式；动画颜色通过color设置 | `string` | `''` |
| spinnerClassName | 动画容器样式类 | `string` | `''` |
| style | 根样式；动画颜色通过color设置 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| LoadingFrame | ViewPartProps |
| LoadingSpinner | ViewPartProps |
| LoadingCircle | SvgPartProps |
| LoadingInner | ViewPartProps |
| LoadingSpoke | ViewPartProps |
| LoadingSpokeTip | ViewPartProps |
| LoadingDot | ViewPartProps |
| LoadingWaveBar | ViewPartProps |
| LoadingWaveInner | ViewPartProps |
| LoadingLabel | TextPartProps |
| LoadingLabelView | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Loading.children | 文字或自定义内容；自定义内容自行使用text包裹文字 | ReactNode |
| LoadingRoot.children | 文字或自定义内容；自定义内容自行使用text包裹文字 | ReactNode |
| LoadingRoot.render | 自定义区域内容 | (state: LoadingRootState) => ReactNode |

## 数据类型

```tsx
export type LoadingType = 'circular' | 'spinner' | 'dots' | 'wave';

export type LoadingSize = 'small' | 'medium' | 'large' | (string & {}) | number;

export type LoadingRootState = NonNullable<
  ReturnType<typeof useLoadingController>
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
| `--cso-ui-font-13` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Loading 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingRoot 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingFrame 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingSpinner 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingCircle 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingInner 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingSpoke 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingSpokeTip 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingDot 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingWaveBar 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingWaveInner 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingLabel 组件源码](./sources/loading/Loading.tsx.txt) · [LoadingLabelView 组件源码](./sources/loading/Loading.tsx.txt) · [示例源码](./sources/loading/demo.tsx.txt) · [文档源码](./sources/loading/docs.md.txt)
