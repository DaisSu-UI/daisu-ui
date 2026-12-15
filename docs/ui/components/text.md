# Text 文本

文本用于展示普通文字、语义状态、格式化金额和脱敏信息，支持多行截断与前后内容。

```tsx
import { Text } from '@daisu-ui/ui';
import { TextRoot } from '@daisu-ui/ui/primitives';
```

## 文字角色

### 统一排版层级

typography 支持 Display_L/M/S、Title_L/M/S、Subtitle_L/M/S、Body_L/M/S、Caption_L/M/S（分别传完整角色名）。字号/字重来自统一主题，显式 size、bold、lineHeight 优先；角色不改变 type/color。角色使用自然行高，不伪造官网固定行高表。Caption_S=8px/Medium 是项目确认的手机扩展，官网手机表未定义；其余角色沿用官网手机值。跟随系统字号，使用宿主字体，不强制加载 HarmonyOS Sans。

```tsx
<Text
  text="页面标题"
  typography="Title_S"
  color="var(--cso-ui-font-primary)"
/>
<Text text="分组标题" typography="Subtitle_L" />
<Text text="正文内容" typography="Body_L" />
<Text text="辅助正文" typography="Body_M" />
<Text text="极小说明" typography="Caption_S" />
```

## 组件类型

### 普通文本与语义颜色

通过 `text` 设置文字，使用 `type` 区分普通、成功和错误等语义状态。

```tsx
<Text text="这是一段正文" />
<Text text="操作成功" type="success" />
<Text text="请检查输入" type="error" />
```

## 内容形态

### 格式化与脱敏

设置 `mode` 选择格式化方式，配合 `format` 对手机号等信息脱敏。

```tsx
<Text text="18888888888" mode="phone" format />
<Text text="12345.67" mode="price" prefix="￥" />
```

### 选取与复制

`selectable` 默认关闭。Android 和 iOS 可长按选取并通过默认菜单复制，Web 由浏览器处理选取。Lynx 的 RTL 文本暂不支持该交互。

```tsx
<Text text="订单编号 SO20261215001" selectable />
```

## 组件样式

### 字号与行数

通过 `size` 和 `lineHeight` 设置字号与行高，`lines` 限制显示行数，`bold` 设置粗体。

```tsx
<Text
  text="长文本会根据设置的行数截断展示。"
  size={16}
  lineHeight={24}
  lines={2}
  bold
/>
```

## Attributes 属性

### Text

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| text | 文本内容 | `string \| number` | 必填 |
| typography | typography 配置 | `TextTypography` | — |
| type | 语义主题 | `'primary' \| 'error' \| 'warning' \| 'alert' \| 'success' \| 'default'` | `'default'` |
| mode | date 为毫秒时间戳、本地时区 YYYY-MM-DD；price 为千分位、两位小数 | `TextMode` | `'text'` |
| format | phone 保留前三后四位；name 保留首尾字，中间 ** | `boolean` | `false` |
| color | 自定义文字样式 | `string` | — |
| size | 自定义文字样式 | `string \| number` | — |
| bold | 粗体、1–5 行截断；使用 Lynx text-maxline | `boolean` | — |
| lines | 粗体、1–5 行截断；使用 Lynx text-maxline | `number` | — |
| selectable | Enable text selection and copying. | `boolean` | — |
| lineHeight | 自定义文字样式 | `string \| number` | — |
| decoration | 文字装饰 | `'none' \| 'underline' \| 'line-through'` | — |
| prefix | 前后内容，节点须适用于 Lynx 内联 text | `ReactNode` | — |
| suffix | 前后内容，节点须适用于 Lynx 内联 text | `ReactNode` | — |
| className | 点击回调或自定义样式类名 | `string` | `''` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| TextRoot | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Text.onTap | 点击回调或自定义样式类名 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Text.prefix | 前后内容，节点须适用于 Lynx 内联 text | ReactNode |
| Text.suffix | 前后内容，节点须适用于 Lynx 内联 text | ReactNode |

## 数据类型

```tsx
export type TextTypography = keyof typeof designTypography;

export type TextMode = 'text' | 'date' | 'phone' | 'name' | 'price';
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
| `--cso-ui-alert` | 共享主题 |
| `--cso-ui-alert-text` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-primary` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-success` | 共享主题 |
| `--cso-ui-success-text` | 共享主题 |
| `--cso-ui-warning` | 共享主题 |
| `--cso-ui-warning-text` | 共享主题 |

## 源代码

[Text 组件源码](./sources/text/Text.tsx.txt) · [TextRoot 组件源码](./sources/text/structure.ts.txt) · [示例源码](./sources/text/demo.tsx.txt) · [文档源码](./sources/text/docs.md.txt)
