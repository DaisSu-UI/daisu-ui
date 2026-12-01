# Sticky 粘性布局

吸顶组件在滚动时将内容固定在容器顶部，适合分类标题、筛选栏和操作区。

```tsx
import { Sticky, StickyBox } from '@daisu-ui/ui';
import { StickyBoxRoot, StickyRoot, StickyFrame, StickySentinel, StickyContainer, StickyContent, StickyContentMeasure, StickyBoxFrame, StickyBoxMeasure } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 吸顶内容

使用 `StickyBox` 包裹内容区域，`Sticky` 中放置需要吸顶的内容。容器默认占满父级宽度；空内容可随后动态插入，滚回后恢复自然布局。在所属滚动容器的 `bindscroll` 中调用 `StickyRef.refresh()`，可校正观察回调遗漏，并避免为同步滚动而更新整页状态；已有状态模型也可传入 `scrollTop`。测量按16ms合并，容器使用独立尺寸探针，吸顶时锁定内容宽度，避免后代布局和底部边界引起反复更新。

```tsx
<StickyBox>
  <Sticky>
    <view style={{ height: '48px' }}>
      <text>吸顶标题</text>
    </view>
  </Sticky>
  <view style={{ height: '800px' }}>
    <text>滚动内容</text>
  </view>
</StickyBox>
```

## 组件样式

### 顶部偏移

通过 `offsetTop` 设置吸顶时与顶部的距离，为导航栏等内容保留空间。

```tsx
<Sticky offsetTop={44}>
  <text>为导航栏预留位置</text>
</Sticky>
```

## 滚动同步

### 通过实例重新测量

在所属滚动容器的 bindscroll 中调用 StickyRef.refresh()，无需为每一帧 scrollTop 更新整页状态。refresh 只排入既有的16ms合并测量队列；容器末尾约束、动态内容和卸载取消保持生效。多个实例分别调用各自的 refresh；StickyRoot 使用同一实例契约。

```tsx
import { useRef } from '@lynx-js/react';

import type { StickyRef } from '@daisu-ui/ui';

const sticky = useRef<StickyRef>(null);

<scroll-view
  style={{ height: '480px' }}
  scroll-orientation="vertical"
  bindscroll={() => {
    'background only';
    sticky.current?.refresh();
  }}
>
  <view style={{ height: '120px' }} />
  <StickyBox>
    <Sticky ref={sticky} offsetTop={44}>
      <text>吸顶标题</text>
    </Sticky>
    <view style={{ height: '800px' }}>
      <text>滚动内容</text>
    </view>
  </StickyBox>
</scroll-view>
```

## Attributes 属性

### Sticky

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| offsetTop | 顶部偏移距离 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `1` |
| scrollTop | 所属滚动容器的当前位置，用于校正遗漏的观察回调；也可在 bindscroll 中调用 StickyRef.refresh()，避免逐帧更新页面状态 | `number` | — |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### StickyBox

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### StickyBoxRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### StickyRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| offsetTop | 顶部偏移距离 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `1` |
| scrollTop | 所属滚动容器的当前位置，用于校正遗漏的观察回调；也可在 bindscroll 中调用 StickyRef.refresh()，避免逐帧更新页面状态 | `number` | — |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| StickyFrame | ViewPartProps |
| StickySentinel | ViewPartProps |
| StickyContainer | ViewPartProps |
| StickyContent | ViewPartProps |
| StickyContentMeasure | ViewPartProps |
| StickyBoxFrame | ViewPartProps |
| StickyBoxMeasure | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Sticky.children | 自定义内容 | ReactNode |
| StickyBox.children | 自定义内容 | ReactNode |
| StickyBoxRoot.children | 自定义内容 | ReactNode |
| StickyBoxRoot.render | 自定义区域内容 | (state: StickyBoxRootState) => ReactNode |
| StickyRoot.children | 自定义内容 | ReactNode |
| StickyRoot.render | 自定义区域内容 | (state: StickyRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| refresh | 合并请求重新测量位置；可在滚动回调中调用，无需将 scrollTop 写入页面状态。 | () => void |

## 数据类型

```tsx
export type StickyBoxRootState = NonNullable<
  ReturnType<typeof useStickyBoxController>
>;

export type StickyRootState = NonNullable<
  ReturnType<typeof useStickyController>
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

[Sticky 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyBox 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyBoxRoot 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyRoot 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyFrame 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickySentinel 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyContainer 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyContent 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyContentMeasure 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyBoxFrame 组件源码](./sources/sticky/Sticky.tsx.txt) · [StickyBoxMeasure 组件源码](./sources/sticky/Sticky.tsx.txt) · [示例源码](./sources/sticky/demo.tsx.txt) · [文档源码](./sources/sticky/docs.md.txt)
