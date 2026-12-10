# Sidebar 侧边栏

侧边栏用于纵向分类导航，可与内容区组合实现页面切换或锚点联动。

```tsx
import { Sidebar } from '@daisu-ui/ui';
import { SidebarRoot, SidebarFrame, SidebarItemPart, SidebarIndicator, SidebarIcon, SidebarLabel } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 基础分类

通过 `items` 配置分类，`value` 指定当前分类，`onChange` 返回选中的值与文案。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | number>('hot');

<Sidebar
  value={value}
  onChange={(event) => {
    'background only';
    setValue(event.value);
  }}
  items={[
    { value: 'hot', label: '热门推荐' },
    { value: 'new', label: '新品上架' },
  ]}
/>
```

## 交互用法

### 切换前确认

通过 `beforeChange` 在切换前执行校验，返回 `true` 允许切换，返回 `false` 阻止切换。

```tsx
<Sidebar
  items={[
    { value: 0, label: '分类一' },
    { value: 1, label: '分类二' },
  ]}
  beforeChange={async (value) => {
    'background only';
    console.log(value);
    return true;
  }}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户切换且beforeChange通过后反馈；重复、禁用和回填不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Sidebar
  items={[
    { value: 'a', label: '选项A' },
    { value: 'b', label: '选项B' },
  ]}
  enableHapticFeedback
/>
```

## Attributes 属性

### Sidebar

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| items | 对应 SidebarItem 子项，value 必须唯一 | `readonly SidebarItem[]` | 必填 |
| value | 对应 model-value，严格区分数字与字符串 | `SidebarValue` | — |
| defaultValue | 非受控初始值，未匹配项时无选中态 | `SidebarValue` | `0` |
| beforeChange | 当前官网签名；不是旧版 {value, resolve} 回调 | `SidebarBeforeChange` | — |
| className | 对应 custom-class / custom-style | `string` | `''` |
| style | 对应 custom-class / custom-style | `CSSProperties` | — |

### SidebarRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| items | 对应 SidebarItem 子项，value 必须唯一 | `readonly SidebarItem[]` | 必填 |
| value | 对应 model-value，严格区分数字与字符串 | `SidebarValue` | — |
| defaultValue | 非受控初始值，未匹配项时无选中态 | `SidebarValue` | `0` |
| beforeChange | 当前官网签名；不是旧版 {value, resolve} 回调 | `SidebarBeforeChange` | — |
| className | 对应 custom-class / custom-style | `string` | `''` |
| style | 对应 custom-class / custom-style | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SidebarFrame | ViewPartProps |
| SidebarItemPart | ViewPartProps |
| SidebarIndicator | ViewPartProps |
| SidebarIcon | ViewPartProps |
| SidebarLabel | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Sidebar.onChange | 切换到另一可用项且钩子允许后触发 | (event: { value: SidebarValue; label: string }) => void |
| SidebarRoot.onChange | 切换到另一可用项且钩子允许后触发 | (event: { value: SidebarValue; label: string }) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| SidebarRoot.render | 自定义区域内容 | (state: SidebarRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type SidebarItem = {
  value: SidebarValue;
  label: string;
  disabled?: boolean;
  icon?: string;
  renderIcon?: (state: { active: boolean; disabled: boolean }) => ReactNode;
  badge?: string | number;
  isDot?: boolean;
  max?: number;
  badgeProps?: SidebarBadgeProps;
  className?: string;
  style?: CSSProperties;
};

export type SidebarValue = string | number;

export type SidebarBeforeChange = (
  value: SidebarValue,
) => boolean | Promise<boolean>;

export type SidebarRootState = NonNullable<
  ReturnType<typeof useSidebarController>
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
| `--cso-ui-dark-display` | 共享主题 |
| `--cso-ui-disabled-text` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-light-display` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-subtitle-s-font-weight` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Sidebar 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarRoot 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarFrame 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarItemPart 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarIndicator 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarIcon 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [SidebarLabel 组件源码](./sources/sidebar/Sidebar.tsx.txt) · [示例源码](./sources/sidebar/demo.tsx.txt) · [文档源码](./sources/sidebar/docs.md.txt)
