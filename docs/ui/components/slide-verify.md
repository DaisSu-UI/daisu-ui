# SlideVerify 滑动验证

滑动验证要求用户拖动滑块完成确认，适合表单提交前的交互校验。

```tsx
import { SlideVerify } from '@daisu-ui/ui';
import { SlideVerifyRoot, SlideVerifyFrame, SlideVerifyCopy, SlideVerifyTrack, SlideVerifySuccessCopy, SlideVerifyButton } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 滑动确认

滑块到达确认位置后触发 `onSuccess`。

```tsx
<SlideVerify
  onSuccess={() => {
    'background only';
    console.log('验证通过');
  }}
/>
```

## 组件状态

### 禁用与自定义文案

设置 `disabled` 禁止拖动，通过 `text` 和 `successText` 设置验证前后的文案。

```tsx
<SlideVerify disabled />
<SlideVerify text="拖动滑块完成验证" successText="验证成功" />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。完成验证反馈一次；取消或reset不反馈。另可设置successHapticFeedbackType/failureHapticFeedbackType，分别优先于通用类型；未指定时成功light、失败medium。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<SlideVerify
  enableHapticFeedback
  successHapticFeedbackType="light"
  failureHapticFeedbackType="medium"
/>
```

## Attributes 属性

### SlideVerify

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| successHapticFeedbackType | 验证成功的反馈类型；默认light，优先于通用hapticFeedbackType。 | `HapticFeedbackType` | — |
| failureHapticFeedbackType | 验证失败的反馈类型；默认medium，取消手势不触发。 | `HapticFeedbackType` | — |
| width | 宽度 | `number \| string` | `'100%'` |
| height | 高度 | `number \| string` | `40` |
| tolerance | 滑动确认的允许误差 | `number` | `10` |
| text | 显示文字 | `ReactNode` | — |
| successText | successText 配置 | `ReactNode` | — |
| disabled | 是否禁用 | `boolean` | — |
| backgroundColor | 背景颜色 | `string` | — |
| activeBackgroundColor | 激活状态背景色 | `string` | — |
| icon | 图标内容 | `string` | `'double-right'` |
| successIcon | 成功状态图标 | `string` | `'check-circle-fill'` |
| iconSize | 图标尺寸 | `number` | `20` |
| successIconSize | 成功状态图标尺寸 | `number` | `20` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### SlideVerifyRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| successHapticFeedbackType | 验证成功的反馈类型；默认light，优先于通用hapticFeedbackType。 | `HapticFeedbackType` | — |
| failureHapticFeedbackType | 验证失败的反馈类型；默认medium，取消手势不触发。 | `HapticFeedbackType` | — |
| width | 宽度 | `number \| string` | `'100%'` |
| height | 高度 | `number \| string` | `40` |
| tolerance | 滑动确认的允许误差 | `number` | `10` |
| text | 显示文字 | `ReactNode` | — |
| successText | successText 配置 | `ReactNode` | — |
| disabled | 是否禁用 | `boolean` | — |
| backgroundColor | 背景颜色 | `string` | — |
| activeBackgroundColor | 激活状态背景色 | `string` | — |
| icon | 图标内容 | `string` | `'double-right'` |
| successIcon | 成功状态图标 | `string` | `'check-circle-fill'` |
| iconSize | 图标尺寸 | `number` | `20` |
| successIconSize | 成功状态图标尺寸 | `number` | `20` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SlideVerifyFrame | ViewPartProps |
| SlideVerifyCopy | ViewPartProps |
| SlideVerifyTrack | ViewPartProps |
| SlideVerifySuccessCopy | ViewPartProps |
| SlideVerifyButton | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| SlideVerify.onSuccess | 对应操作发生时触发 | () => void |
| SlideVerify.onFail | 对应操作发生时触发 | () => void |
| SlideVerifyRoot.onSuccess | 对应操作发生时触发 | () => void |
| SlideVerifyRoot.onFail | 对应操作发生时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| SlideVerify.text | 显示文字 | ReactNode |
| SlideVerify.successText | 自定义区域内容 | ReactNode |
| SlideVerify.renderIcon | 自定义图标 | ReactNode |
| SlideVerify.renderSuccessIcon | 自定义区域内容 | ReactNode |
| SlideVerifyRoot.text | 显示文字 | ReactNode |
| SlideVerifyRoot.successText | 自定义区域内容 | ReactNode |
| SlideVerifyRoot.renderIcon | 自定义图标 | ReactNode |
| SlideVerifyRoot.renderSuccessIcon | 自定义区域内容 | ReactNode |
| SlideVerifyRoot.render | 自定义区域内容 | (state: SlideVerifyRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| init | 调用实例方法 | () => Promise<void> |
| reset | 重置状态 | () => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type SlideVerifyRootState = NonNullable<
  ReturnType<typeof useSlideVerifyController>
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
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-success` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[SlideVerify 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifyRoot 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifyFrame 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifyCopy 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifyTrack 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifySuccessCopy 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [SlideVerifyButton 组件源码](./sources/slide-verify/SlideVerify.tsx.txt) · [示例源码](./sources/slide-verify/demo.tsx.txt) · [文档源码](./sources/slide-verify/docs.md.txt)
