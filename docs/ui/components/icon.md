# Icon 图标

图标用于表示操作、状态和导航。支持 351 个内置 SVG 图标名称、图片地址、自定义颜色与尺寸。内置图形来自 Tabler Icons 3.53.0 和 TDesign Icons 0.4.8 的智能分类，均采用 MIT 许可。

```tsx
import { Icon } from '@daisu-ui/ui';
import { IconRoot, IconFrame, IconSvg, IconSvgImage } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 内置图标

通过 `name` 指定内置图标名称。

```tsx
<Icon name="home" />
<Icon name="search-line" />
<Icon name="settings" />
```

### 智能图标

智能分类包括官方的 25 个描边款和 21 个填充款。填充款使用官方 -filled 名称，TDesign 的 robot 描边款通过 tdesign-robot 引用。

```tsx
<Icon name="ai-article" />
<Icon name="ai-article-filled" />
<Icon name="tdesign-robot" />
```

## 组件样式

### 颜色与尺寸

通过 `color` 设置图标颜色，`size` 设置图标尺寸，单位为 px。

```tsx
<Icon name="heart-fill" size={32} color="#f14646" />
```

## 交互用法

### 点击图标

通过 `onTap` 响应点击，为可操作图标设置 `accessibilityLabel` 说明用途。

```tsx
<Icon
  name="download"
  accessibilityLabel="下载文件"
  onTap={() => {
    'background only';
    console.log('下载');
  }}
/>
```

## Attributes 属性

### Icon

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| name | 名称或标识 | `IconName \| (string & {})` | 必填 |
| color | 内容颜色 | `string` | — |
| size | 尺寸 | `number` | `16` |
| className | 根节点自定义类名 | `string` | `''` |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

### IconRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| name | 名称或标识 | `IconName \| (string & {})` | 必填 |
| color | 内容颜色 | `string` | — |
| size | 尺寸 | `number` | `16` |
| className | 根节点自定义类名 | `string` | `''` |
| accessibilityLabel | 读屏工具使用的操作说明 | `string` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| IconFrame | ViewPartProps |
| IconSvg | SvgPartProps |
| IconSvgImage | ImagePartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Icon.onTap | 点击时触发 | () => void |
| IconRoot.onTap | 点击时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| IconRoot.render | 自定义区域内容 | (state: IconRootState) => ReactNode |

## 数据类型

```tsx
export type IconName = keyof typeof iconPaths;

export type IconRootState = NonNullable<ReturnType<typeof useIconController>>;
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

[Icon 组件源码](./sources/icon/Icon.tsx.txt) · [IconRoot 组件源码](./sources/icon/Icon.tsx.txt) · [IconFrame 组件源码](./sources/icon/Icon.tsx.txt) · [IconSvg 组件源码](./sources/icon/Icon.tsx.txt) · [IconSvgImage 组件源码](./sources/icon/Icon.tsx.txt) · [示例源码](./sources/icon/demo.tsx.txt) · [文档源码](./sources/icon/docs.md.txt)
