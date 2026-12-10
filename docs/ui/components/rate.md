# Rate 评分

评分用于展示或选择评分等级，支持半星、只读、禁用和自定义图标。

```tsx
import { Rate } from '@daisu-ui/ui';
import { RateRoot, RateFrame, RateItem, RateEmpty, RateGlyph, RateFill, RateHit } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 受控评分

通过 `value` 和 `onChange` 管理评分，事件中的 `value` 为选中的分值。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState(3);

<Rate
  value={value}
  onChange={(event) => {
    'background only';
    setValue(event.value);
  }}
/>
```

## 组件状态

### 只读与禁用

设置 `readonly` 展示只读评分，设置 `disabled` 展示禁用状态。

```tsx
<Rate value={4} readonly />
<Rate value={3} disabled />
```

## 组件样式

### 数量与尺寸

通过 `num` 设置评分图标数量，`size` 设置尺寸，`color` 设置未选中图标颜色。

```tsx
<Rate num={5} size={28} color="#f57f00" />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户改变有效评分档位时反馈；程序回填、重复、readonly和disabled不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Rate enableHapticFeedback hapticFeedbackType="selection" />
```

## Attributes 属性

### Rate

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `number \| null` | — |
| defaultValue | 非受控模式的初始值 | `number` | `0` |
| num | 评分图标数量 | `number` | `5` |
| readonly | 是否只读 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | — |
| size | 尺寸 | `number \| string` | `24` |
| space | 相邻项间距 | `number \| string` | `6` |
| color | 内容颜色 | `string` | — |
| activeColor | 选中状态颜色 | `string \| readonly string[]` | `'#faad14'` |
| disabledColor | 禁用状态颜色 | `string` | — |
| icon | 图标内容 | `IconName` | `'star-fill'` |
| activeIcon | 激活状态图标 | `IconName` | `'star-fill'` |
| allowHalf | 是否允许选择半星 | `boolean` | `false` |
| clearable | 是否显示清空入口 | `boolean` | `false` |
| block | 是否占满父容器宽度 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### RateRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| value | 当前值；传入后由调用方更新 | `number \| null` | — |
| defaultValue | 非受控模式的初始值 | `number` | `0` |
| num | 评分图标数量 | `number` | `5` |
| readonly | 是否只读 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | — |
| size | 尺寸 | `number \| string` | `24` |
| space | 相邻项间距 | `number \| string` | `6` |
| color | 内容颜色 | `string` | — |
| activeColor | 选中状态颜色 | `string \| readonly string[]` | `'#faad14'` |
| disabledColor | 禁用状态颜色 | `string` | — |
| icon | 图标内容 | `IconName` | `'star-fill'` |
| activeIcon | 激活状态图标 | `IconName` | `'star-fill'` |
| allowHalf | 是否允许选择半星 | `boolean` | `false` |
| clearable | 是否显示清空入口 | `boolean` | `false` |
| block | 是否占满父容器宽度 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| RateFrame | ViewPartProps |
| RateItem | ViewPartProps |
| RateEmpty | ViewPartProps |
| RateGlyph | SvgPartProps |
| RateFill | ViewPartProps |
| RateHit | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Rate.onChange | 值发生变化时触发 | (event: { value: number }) => void |
| RateRoot.onChange | 值发生变化时触发 | (event: { value: number }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| RateRoot.render | 自定义区域内容 | (state: RateRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type IconName = keyof typeof iconPaths;

export type RateRootState = NonNullable<ReturnType<typeof useRateController>>;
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
| `--cso-ui-dark-display` | 共享主题 |
| `--cso-ui-light-display` | 共享主题 |

## 源代码

[Rate 组件源码](./sources/rate/Rate.tsx.txt) · [RateRoot 组件源码](./sources/rate/Rate.tsx.txt) · [RateFrame 组件源码](./sources/rate/Rate.tsx.txt) · [RateItem 组件源码](./sources/rate/Rate.tsx.txt) · [RateEmpty 组件源码](./sources/rate/Rate.tsx.txt) · [RateGlyph 组件源码](./sources/rate/Rate.tsx.txt) · [RateFill 组件源码](./sources/rate/Rate.tsx.txt) · [RateHit 组件源码](./sources/rate/Rate.tsx.txt) · [示例源码](./sources/rate/demo.tsx.txt) · [文档源码](./sources/rate/docs.md.txt)
