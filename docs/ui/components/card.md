# Card 卡片

卡片用于聚合标题、正文与底部操作。内部标题16/500/24、长正文16/400/24、短摘要14/20、元信息12；header顶部/左右16、body16（有header时body顶部8），标题描述间4；外置分区标题18属于页面组合，不把每张卡片标题都升级为分区。标准卡片适合独立内容块，矩形卡片适合连续列表。

```tsx
import { Card } from '@daisu-ui/ui';
import { CardRoot, CardHeader, CardTitle, CardDescription, CardContent, CardFooter, CardSeparator } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 标准卡片

设置 `variant="standard"` 使用标准卡片，通过 `title` 设置标题。

```tsx
<Card variant="standard" title="生活记录">
  <text>今天也是值得记录的一天。</text>
</Card>
```

### 矩形卡片

设置 `type="rectangle"` 使用矩形卡片，适合连续排列的内容区域。

```tsx
<Card type="rectangle" title="项目动态">
  <text>项目已更新。</text>
</Card>
```

## 交互反馈

### 整卡按压动效

pressable 为整张卡片启用与 Button 相同的主线程按压动效，包含标题、正文、底部和留白；底部按钮保留自己的点击操作。默认关闭，演示页全部卡片已开启。按下缩放至 0.96，松开弹簧回弹；移动和取消时恢复。遵循 ConfigProvider.motion：reducedMotion 使用短暂透明度反馈，enabled=false 关闭动效。按压会控制根节点的 transform / opacity，业务变换应放在外层容器。

```tsx
import { Button } from '@daisu-ui/ui';

<Card
  pressable
  variant="standard"
  title="生活记录"
  footer={<Button label="点赞" size="small" />}
>
  <text>按住卡片任意位置查看反馈。</text>
</Card>
```

## 内容形态

### 自定义标题与操作

通过 `title` 自定义标题节点，通过 `footer` 设置底部操作，子节点作为正文内容。

```tsx
<Card
  variant="standard"
  title={<text>订单详情</text>}
  footer={<Button label="查看" size="small" />}
>
  <text>订单编号：20260001</text>
</Card>
```

## Attributes 属性

### Card

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | ReactNode；字符串/数字用原生text，standard单行省略；复杂标题使用 ReactNode | `ReactNode` | — |
| description | 兼容原业务说明，standard也可使用 | `string` | — |
| children | 卡片内容，原始字符串/数字自动包text；standard始终保留内容容器 | `ReactNode` | — |
| footer | 底部ReactNode；未提供/false不渲染，0有效 | `ReactNode` | — |
| variant | business保留既有样式；standard使用标准样式 | `'business' \| 'standard'` | — |
| type | rectangle：矩形、无横边距和阴影；未传variant时自动选standard | `'rectangle'` | — |
| pressable | Enable Button's shared press feedback across the entire card, including whitespace. | `boolean` | `false` |
| customTitleClass | 三个区域的类名 | `string` | `''` |
| customContentClass | 三个区域的类名 | `string` | `''` |
| customFooterClass | 三个区域的类名 | `string` | `''` |
| className | 根节点样式 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CardRoot | ViewPartProps |
| CardHeader | ViewPartProps |
| CardTitle | TextPartProps |
| CardDescription | TextPartProps |
| CardContent | ViewPartProps |
| CardFooter | ViewPartProps |
| CardSeparator | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Card.title | ReactNode；字符串/数字用原生text，standard单行省略；复杂标题使用 ReactNode | ReactNode |
| Card.children | 卡片内容，原始字符串/数字自动包text；standard始终保留内容容器 | ReactNode |
| Card.footer | 底部ReactNode；未提供/false不渲染，0有效 | ReactNode |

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
| `--cso-ui-body-l-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-corner-radius-level8` | 共享主题 |
| `--cso-ui-font-primary` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-subtitle-m-font-size` | 共享主题 |
| `--cso-ui-subtitle-m-font-weight` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Card 组件源码](./sources/card/Card.tsx.txt) · [CardRoot 组件源码](./sources/card/structure.ts.txt) · [CardHeader 组件源码](./sources/card/structure.ts.txt) · [CardTitle 组件源码](./sources/card/structure.ts.txt) · [CardDescription 组件源码](./sources/card/structure.ts.txt) · [CardContent 组件源码](./sources/card/structure.ts.txt) · [CardFooter 组件源码](./sources/card/structure.ts.txt) · [CardSeparator 组件源码](./sources/card/structure.ts.txt) · [示例源码](./sources/card/demo.tsx.txt) · [文档源码](./sources/card/docs.md.txt)
