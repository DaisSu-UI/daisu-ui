# 轻量控件

EmptyState 提供简洁的空状态组合；图片与插槽场景使用 [Empty](empty.md)。

```tsx
import { EmptyState } from '@daisu-ui/ui';
import { EmptyStateRoot, EmptyStateFrame, EmptyMark, EmptyMarkLine, EmptyTitle, EmptyDescription, EmptyAction } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 空状态与重试

默认标题为“暂无数据”。仅设置 actionLabel 时显示按钮，点击调用 onAction；它不会自动重新请求数据，也不支持 Empty 的图片和插槽属性。

```tsx
<EmptyState
  title="暂无记录"
  description="请调整条件后重试"
  actionLabel="重试"
  onAction={() => {
    'background only';
    console.log('重试');
  }}
/>
```

## Attributes 属性

### EmptyState

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 标题内容 | `string` | — |
| description | 补充描述 | `string` | — |
| actionLabel | 空状态操作按钮文案，非空时显示按钮 | `string` | — |

### EmptyStateRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 标题内容 | `string` | — |
| description | 补充描述 | `string` | — |
| actionLabel | 空状态操作按钮文案，非空时显示按钮 | `string` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| EmptyStateFrame | ViewPartProps |
| EmptyMark | ViewPartProps |
| EmptyMarkLine | ViewPartProps |
| EmptyTitle | TextPartProps |
| EmptyDescription | TextPartProps |
| EmptyAction | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| EmptyState.onAction | 点击空状态按钮时触发，不自动请求数据 | () => void |
| EmptyStateRoot.onAction | 点击空状态按钮时触发，不自动请求数据 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| EmptyStateRoot.render | 自定义区域内容 | (state: EmptyStateRootState) => ReactNode |

## 数据类型

```tsx
export type EmptyStateRootState = NonNullable<
  ReturnType<typeof useEmptyStateController>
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

[EmptyState 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyStateRoot 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyStateFrame 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyMark 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyMarkLine 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyTitle 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyDescription 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [EmptyAction 组件源码](./sources/compact-controls/EmptyState.tsx.txt) · [文档源码](./sources/compact-controls/docs.md.txt)
