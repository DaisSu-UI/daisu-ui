# Steps 步骤条

步骤条用于展示任务流程和当前进度，支持方向、状态与自定义图标内容。

```tsx
import { Steps, Step } from '@daisu-ui/ui';
import { StepsRoot, StepsFrame, StepFrame, StepHeader, StepLine, StepIndicator, StepDot, StepCircle, StepNumber, StepContent, StepRoot } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 水平步骤条

在 `Steps` 中组合 `Step`，通过 `active` 指定当前步骤索引。

```tsx
<Steps active={1}>
  <Step title="已下单" />
  <Step title="运输中" />
  <Step title="已完成" />
</Steps>
```

## 布局能力

### 垂直步骤条

设置 `vertical` 使用垂直排列，通过 `description` 设置步骤补充说明。

```tsx
<Steps active={1} vertical>
  <Step title="提交申请" description="资料已提交" />
  <Step title="审核中" description="请耐心等待" />
</Steps>
```

## Attributes 属性

### Steps

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| active | 当前步骤或激活状态 | `number` | `0` |
| vertical | 是否垂直排列 | `boolean` | `false` |
| dot | 是否显示圆点 | `boolean` | `false` |
| space | 相邻项间距 | `number \| string` | — |
| alignCenter | 是否居中对齐 | `boolean` | `false` |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### Step

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 标题内容 | `ReactNode` | — |
| description | 补充描述 | `ReactNode` | — |
| icon | 图标内容 | `ReactNode` | — |
| status | 当前状态 | `StepStatus` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### StepsRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| active | 当前步骤或激活状态 | `number` | `0` |
| vertical | 是否垂直排列 | `boolean` | `false` |
| dot | 是否显示圆点 | `boolean` | `false` |
| space | 相邻项间距 | `number \| string` | — |
| alignCenter | 是否居中对齐 | `boolean` | `false` |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### StepRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 标题内容 | `ReactNode` | — |
| description | 补充描述 | `ReactNode` | — |
| icon | 图标内容 | `ReactNode` | — |
| status | 当前状态 | `StepStatus` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| StepsFrame | ViewPartProps |
| StepFrame | ViewPartProps |
| StepHeader | ViewPartProps |
| StepLine | ViewPartProps |
| StepIndicator | ViewPartProps |
| StepDot | ViewPartProps |
| StepCircle | ViewPartProps |
| StepNumber | TextPartProps |
| StepContent | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Steps.children | 自定义内容 | ReactNode |
| Step.title | 标题内容 | ReactNode |
| Step.description | 补充描述 | ReactNode |
| Step.icon | 图标内容 | ReactNode |
| StepsRoot.children | 自定义内容 | ReactNode |
| StepsRoot.render | 自定义区域内容 | (state: StepsRootState) => ReactNode |
| StepRoot.title | 标题内容 | ReactNode |
| StepRoot.description | 补充描述 | ReactNode |
| StepRoot.icon | 图标内容 | ReactNode |
| StepRoot.render | 自定义区域内容 | (state: StepRootState) => ReactNode |

## 数据类型

```tsx
export type StepStatus = 'finished' | 'process' | 'wait' | 'error';

export type StepsRootState = NonNullable<ReturnType<typeof useStepsController>>;

export type StepRootState = NonNullable<ReturnType<typeof useStepController>>;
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
| `--cso-ui-body-l-font-weight` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-soft` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-step-dot-finished-bg` | 共享主题 |
| `--cso-ui-step-finished-bg` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Steps 组件源码](./sources/steps/Steps.tsx.txt) · [Step 组件源码](./sources/steps/Steps.tsx.txt) · [StepsRoot 组件源码](./sources/steps/Steps.tsx.txt) · [StepsFrame 组件源码](./sources/steps/Steps.tsx.txt) · [StepFrame 组件源码](./sources/steps/Steps.tsx.txt) · [StepHeader 组件源码](./sources/steps/Steps.tsx.txt) · [StepLine 组件源码](./sources/steps/Steps.tsx.txt) · [StepIndicator 组件源码](./sources/steps/Steps.tsx.txt) · [StepDot 组件源码](./sources/steps/Steps.tsx.txt) · [StepCircle 组件源码](./sources/steps/Steps.tsx.txt) · [StepNumber 组件源码](./sources/steps/Steps.tsx.txt) · [StepContent 组件源码](./sources/steps/Steps.tsx.txt) · [StepRoot 组件源码](./sources/steps/Steps.tsx.txt) · [示例源码](./sources/steps/demo.tsx.txt) · [文档源码](./sources/steps/docs.md.txt)
