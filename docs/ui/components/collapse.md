# Collapse 折叠面板

折叠面板用于展开或收起分组内容，支持多项展开、手风琴和异步展开校验。

```tsx
import { Collapse, CollapseViewMore } from '@daisu-ui/ui';
import { CollapseRoot, CollapseItemRoot, CollapseViewMoreRoot, CollapseItemFrame, CollapseHeader, CollapseIcon, CollapseIconView, CollapseTitle, CollapseChevron, CollapseRegion, CollapseBody, CollapseFrame, CollapseViewMoreFrame, CollapseViewMoreText, CollapseViewMoreAction } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 多项展开

通过 `items` 配置面板，每项的 `name` 标识面板，`title` 设置标题，`content` 设置内容。面板分隔线为 0.5px，右侧使用 24px 箭头图标，展开时旋转。

```tsx
<Collapse
  items={[
    { name: 'one', title: '标题一', content: <text>内容一</text> },
    { name: 'two', title: '标题二', content: <text>内容二</text> },
  ]}
/>
```

## 交互模式

### 手风琴

设置 `accordion` 后每次只展开一项，`defaultValue` 指定默认展开项。

```tsx
<Collapse
  accordion
  defaultValue={['one']}
  items={[
    { name: 'one', title: '标题一', content: <text>内容一</text> },
    { name: 'two', title: '标题二', content: <text>内容二</text> },
  ]}
/>
```

## 组件状态

### 禁用选项

在面板项上设置 `disabled`，该项不能展开。

```tsx
<Collapse
  items={[
    {
      name: 'one',
      title: '禁用面板',
      disabled: true,
      content: <text>内容</text>,
    },
  ]}
/>
```

## 内容形态

### 查看更多

通过 `text` 设置长文案，通过 `lineCount` 指定折叠时显示的行数。

```tsx
<CollapseViewMore
  text="这是一段较长的说明文字，可以在折叠状态下展示摘要，并通过查看更多展开全部内容。"
  lineCount={2}
/>
```

## Attributes 属性

### Collapse

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| duration | 动画或显示时长，单位 ms | `number` | — |
| items | 数据项配置 | `CollapseItemData[]` | 必填 |
| value | 当前值；传入后由调用方更新 | `string[]` | — |
| defaultValue | 非受控模式的初始值 | `string[]` | `[]` |
| accordion | 是否每次只展开一项 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |

### CollapseViewMore

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| text | 显示文字 | `string` | 必填 |
| value | 当前值；传入后由调用方更新 | `boolean` | — |
| defaultValue | 非受控模式的初始值 | `boolean` | `false` |
| lineCount | lineCount 配置 | `number` | `2` |

### CollapseRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| duration | 动画或显示时长，单位 ms | `number` | — |
| items | 数据项配置 | `CollapseItemData[]` | 必填 |
| value | 当前值；传入后由调用方更新 | `string[]` | — |
| defaultValue | 非受控模式的初始值 | `string[]` | `[]` |
| accordion | 是否每次只展开一项 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |

### CollapseItemRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| duration | 动画或显示时长，单位 ms | `number` | — |
| name | 名称或标识 | `string` | 必填 |
| title | 标题内容 | `string` | 必填 |
| content | 内容 | `ReactNode` | 必填 |
| icon | 图标内容 | `ReactNode` | — |
| disabled | 是否禁用 | `boolean` | `false` |
| beforeExpand | beforeExpand 配置 | `(name: string) => boolean \| Promise<boolean>` | — |
| expanded | expanded 配置 | `boolean` | 必填 |
| last | 是否为分组最后一项 | `boolean` | `false` |

### CollapseViewMoreRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| text | 显示文字 | `string` | 必填 |
| value | 当前值；传入后由调用方更新 | `boolean` | — |
| defaultValue | 非受控模式的初始值 | `boolean` | `false` |
| lineCount | lineCount 配置 | `number` | `2` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CollapseItemFrame | ViewPartProps |
| CollapseHeader | ViewPartProps |
| CollapseIcon | TextPartProps |
| CollapseIconView | ViewPartProps |
| CollapseTitle | TextPartProps |
| CollapseChevron | ViewPartProps |
| CollapseRegion | ViewPartProps |
| CollapseBody | ViewPartProps |
| CollapseFrame | ViewPartProps |
| CollapseViewMoreFrame | ViewPartProps |
| CollapseViewMoreText | TextPartProps |
| CollapseViewMoreAction | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Collapse.onChange | 值发生变化时触发 | (value: string[]) => void |
| CollapseViewMore.onChange | 值发生变化时触发 | (value: boolean) => void |
| CollapseRoot.onChange | 值发生变化时触发 | (value: string[]) => void |
| CollapseItemRoot.onToggle | 对应操作发生时触发 | () => void |
| CollapseViewMoreRoot.onChange | 值发生变化时触发 | (value: boolean) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| CollapseRoot.render | 自定义区域内容 | (state: CollapseRootState) => ReactNode |
| CollapseItemRoot.content | 内容 | ReactNode |
| CollapseItemRoot.icon | 图标内容 | ReactNode |
| CollapseItemRoot.render | 自定义区域内容 | (state: CollapseItemRootState) => ReactNode |
| CollapseViewMoreRoot.render | 自定义区域内容 | (state: CollapseViewMoreRootState) => ReactNode |

## 数据类型

```tsx
export type CollapseItemData = {
  /** 展开与收起动画时长，单位为毫秒。 */
  duration?: number;
  name: string;
  title: string;
  content: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
  beforeExpand?: (name: string) => boolean | Promise<boolean>;
};

export type CollapseRootState = NonNullable<
  ReturnType<typeof useCollapseController>
>;

export type CollapseItemRootState = NonNullable<
  ReturnType<typeof useCollapseItemController>
>;

export type CollapseViewMoreRootState = NonNullable<
  ReturnType<typeof useCollapseViewMoreController>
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

[Collapse 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseViewMore 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseRoot 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseItemRoot 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseViewMoreRoot 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseItemFrame 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseHeader 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseIcon 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseIconView 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseTitle 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseChevron 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseRegion 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseBody 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseFrame 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseViewMoreFrame 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseViewMoreText 组件源码](./sources/collapse/Collapse.tsx.txt) · [CollapseViewMoreAction 组件源码](./sources/collapse/Collapse.tsx.txt) · [示例源码](./sources/collapse/demo.tsx.txt) · [文档源码](./sources/collapse/docs.md.txt)
