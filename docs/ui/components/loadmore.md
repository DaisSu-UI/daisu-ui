# loadmore 加载更多

加载更多用于展示分页列表的加载中、全部加载和失败重试状态。

```tsx
import { Loadmore } from '@daisu-ui/ui';
import { LoadmoreRoot, LoadmoreText, LoadmoreFrame, LoadmoreRetry } from '@daisu-ui/ui/primitives';
```

## 组件状态

### 分页状态

通过 `state` 在 `loading`、`finished` 和 `error` 之间切换，`onReload` 响应失败重试。

```tsx
<Loadmore state="loading" />
<Loadmore state="finished" />
<Loadmore
  state="error"
  onReload={() => {
    'background only';
    console.log('重试加载');
  }}
/>
```

## 内容形态

### 自定义文案

通过 `finishedText` 设置全部加载完成后的文案。

```tsx
<Loadmore state="finished" finishedText="已经到底啦" />
```

## Attributes 属性

### Loadmore

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| state | 加载中、完成、错误；未设置时保留容器并不显示状态内容 | `LoadmoreState` | — |
| loadingText | 加载中默认文字 | `string` | — |
| finishedText | 完成文字，默认复用公共Divider | `string` | — |
| errorText | 错误文字；独立“点击重试”提示不包含在此参数中 | `string` | — |
| loadingProps | 传递给公共Loading；自动保留ui-loadmore-loading类名并追加调用方className；默认28px圆环 | `LoadingProps` | — |
| loading | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| finished | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| error | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| className | 根节点样式 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### LoadmoreRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| state | 加载中、完成、错误；未设置时保留容器并不显示状态内容 | `LoadmoreState` | — |
| loadingText | 加载中默认文字 | `string` | — |
| finishedText | 完成文字，默认复用公共Divider | `string` | — |
| errorText | 错误文字；独立“点击重试”提示不包含在此参数中 | `string` | — |
| loadingProps | 传递给公共Loading；自动保留ui-loadmore-loading类名并追加调用方className；默认28px圆环 | `LoadingProps` | — |
| loading | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| finished | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| error | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | `ReactNode` | — |
| className | 根节点样式 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| LoadmoreText | TextPartProps |
| LoadmoreFrame | ViewPartProps |
| LoadmoreRetry | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Loadmore.onReload | 仅error状态点击整个容器触发，支持自定义错误内容；组件不自动改状态或发请求 | () => void |
| LoadmoreRoot.onReload | 仅error状态点击整个容器触发，支持自定义错误内容；组件不自动改状态或发请求 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Loadmore.loading | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| Loadmore.finished | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| Loadmore.error | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| LoadmoreRoot.loading | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| LoadmoreRoot.finished | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| LoadmoreRoot.error | 各状态插槽；参数存在时替换该状态全部默认内容，支持0/空字符串等值；原始文字自动包裹text | ReactNode |
| LoadmoreRoot.render | 自定义区域内容 | (state: LoadmoreRootState) => ReactNode |

## 数据类型

```tsx
export type LoadmoreState = 'loading' | 'finished' | 'error';

export type LoadmoreRootState = NonNullable<
  ReturnType<typeof useLoadmoreController>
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
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Loadmore 组件源码](./sources/loadmore/Loadmore.tsx.txt) · [LoadmoreRoot 组件源码](./sources/loadmore/Loadmore.tsx.txt) · [LoadmoreText 组件源码](./sources/loadmore/Loadmore.tsx.txt) · [LoadmoreFrame 组件源码](./sources/loadmore/Loadmore.tsx.txt) · [LoadmoreRetry 组件源码](./sources/loadmore/Loadmore.tsx.txt) · [示例源码](./sources/loadmore/demo.tsx.txt) · [文档源码](./sources/loadmore/docs.md.txt)
