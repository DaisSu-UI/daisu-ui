# Tabbar 标签栏

标签栏用于切换应用中的主要页面，支持图标、徽标、异步切换校验和底部安全区。平铺内容区基准48px，悬浮56px，系统底部安全区另计；内容区和占位同步跟随系统字号。悬浮栏按视口600px分界：2项168/184px、3项248/272px、4项上限328px、5项起上限360px，并受视口左右各16px限制。悬浮页签可用 `shape="round"` 与 `effect="glass"`，材质铺在整个标签栏背板上。

```tsx
import { Tabbar } from '@daisu-ui/ui';
import { TabbarRoot, TabbarFrame, TabbarItemPart, TabbarItemBody, TabbarItemTitle, TabbarPlaceholder } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 基础标签栏

通过 `items` 配置标签项，`value` 指定当前项，`onChange` 返回新的选中值。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | number>(0);

<Tabbar
  value={value}
  onChange={(event) => {
    'background only';
    setValue(event.value);
  }}
  items={[
    { name: 0, title: '首页', icon: 'home' },
    { name: 1, title: '我的', icon: 'user' },
  ]}
/>
```

## 布局能力

### 固定底部

设置 `fixed` 固定在底部，配合 `placeholder` 和 `safeAreaInsetBottom` 预留内容与安全区空间。

```tsx
<Tabbar
  fixed
  placeholder
  safeAreaInsetBottom
  items={[
    { name: 'home', title: '首页', icon: 'home' },
    { name: 'me', title: '我的', icon: 'user' },
  ]}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户切换且beforeChange通过后反馈；重复、初始化、回填和校验失效不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Tabbar
  items={[
    { name: 'a', title: '首页' },
    { name: 'b', title: '我的' },
  ]}
  enableHapticFeedback
/>
```

## Attributes 属性

### Tabbar

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| items | 子项数据，等宽排列 | `readonly TabbarItem[]` | 必填 |
| value | 对应 v-model，受控或非受控；严格匹配名称，否则使用索引 | `TabbarValue` | — |
| defaultValue | 对应 v-model，受控或非受控；严格匹配名称，否则使用索引 | `TabbarValue` | `0` |
| beforeChange | false、异常或拒绝均阻止切换；旧确认结果不会覆盖新点击 | `TabbarBeforeChange` | — |
| fixed | 固定底部，按需在原位置保留等高占位 | `boolean` | `false` |
| placeholder | 固定底部，按需在原位置保留等高占位 | `boolean` | `false` |
| bordered | 默认形状的顶部细边框；round 忽略此项 | `boolean` | `false` |
| safeAreaInsetBottom | 启用宿主传入的底部安全区 | `boolean` | `false` |
| bottomSafeAreaHeight | 宿主安全距离，px；负数、非有限值按0处理 | `number` | `0` |
| shape | round 水平外边距16px、圆角、阴影 | `'default' \| 'round'` | `'default'` |
| activeColor | 文字与内置图标颜色；SVG 图标请传实际颜色值，如 #1c64fd | `string` | — |
| inactiveColor | 文字与内置图标颜色；SVG 图标请传实际颜色值，如 #1c64fd | `string` | — |
| zIndex | 固定定位层级 | `number` | `10` |
| className | 根节点类名 | `string` | `''` |

### TabbarRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| items | 子项数据，等宽排列 | `readonly TabbarItem[]` | 必填 |
| value | 对应 v-model，受控或非受控；严格匹配名称，否则使用索引 | `TabbarValue` | — |
| defaultValue | 对应 v-model，受控或非受控；严格匹配名称，否则使用索引 | `TabbarValue` | `0` |
| beforeChange | false、异常或拒绝均阻止切换；旧确认结果不会覆盖新点击 | `TabbarBeforeChange` | — |
| fixed | 固定底部，按需在原位置保留等高占位 | `boolean` | `false` |
| placeholder | 固定底部，按需在原位置保留等高占位 | `boolean` | `false` |
| bordered | 默认形状的顶部细边框；round 忽略此项 | `boolean` | `false` |
| safeAreaInsetBottom | 启用宿主传入的底部安全区 | `boolean` | `false` |
| bottomSafeAreaHeight | 宿主安全距离，px；负数、非有限值按0处理 | `number` | `0` |
| shape | round 水平外边距16px、圆角、阴影 | `'default' \| 'round'` | `'default'` |
| activeColor | 文字与内置图标颜色；SVG 图标请传实际颜色值，如 #1c64fd | `string` | — |
| inactiveColor | 文字与内置图标颜色；SVG 图标请传实际颜色值，如 #1c64fd | `string` | — |
| zIndex | 固定定位层级 | `number` | `10` |
| className | 根节点类名 | `string` | `''` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| TabbarFrame | ViewPartProps |
| TabbarItemPart | ViewPartProps |
| TabbarItemBody | ViewPartProps |
| TabbarItemTitle | TextPartProps |
| TabbarPlaceholder | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Tabbar.onChange | 成功切换后触发；重复点击当前项不触发 | (event: { value: TabbarValue }) => void |
| TabbarRoot.onChange | 成功切换后触发；重复点击当前项不触发 | (event: { value: TabbarValue }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| TabbarRoot.render | 自定义区域内容 | (state: TabbarRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type ButtonEffect = 'default' | 'glass';

export type ButtonGlassOptions = {
  /** Blur strength in CSS px; defaults to 16. */
  blurRadius?: number;
  /** Native glass material, when available. Defaults to regular. */
  style?: 'regular' | 'clear';
  /** Native glass touch highlighting. Off by default; does not disable control taps. */
  interactive?: boolean;
  /** Android backdrop capture. Keep true for moving backgrounds; false stops automatic sampling. */
  autoUpdate?: boolean;
  /** Omitted colors follow the current theme. */
  backgroundColor?: string;
  borderColor?: string;
  borderWidth?: number;
};

export type TabbarItem = {
  name?: TabbarValue;
  title?: string;
  icon?: string;
  value?: string | number;
  isDot?: boolean;
  max?: number;
  badgeProps?: Omit<BadgeProps, 'children'>;
  renderIcon?: (state: { active: boolean }) => ReactNode;
  children?: ReactNode;
  className?: string;
};

export type TabbarValue = string | number;

export type TabbarBeforeChange = (
  value: TabbarValue,
) => boolean | Promise<boolean>;

export type TabbarRootState = NonNullable<
  ReturnType<typeof useTabbarController>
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
| `--cso-ui-dark-display` | 共享主题 |
| `--cso-ui-font-10` | 共享主题 |
| `--cso-ui-length-16` | 共享主题 |
| `--cso-ui-length-48` | 共享主题 |
| `--cso-ui-light-display` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Tabbar 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarRoot 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarFrame 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarItemPart 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarItemBody 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarItemTitle 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [TabbarPlaceholder 组件源码](./sources/tabbar/Tabbar.tsx.txt) · [示例源码](./sources/tabbar/demo.tsx.txt) · [文档源码](./sources/tabbar/docs.md.txt)
