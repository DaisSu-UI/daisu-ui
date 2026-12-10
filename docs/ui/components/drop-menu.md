# DropMenu 下拉菜单

下拉菜单适合筛选和排序，由 DropMenu 容器与多个 DropMenuItem 组成。在 `DropMenuItem` 上用 `effect="glass"` 设置下拉面板背板。

```tsx
import { DropMenu, DropMenuItem } from '@daisu-ui/ui';
import { DropMenuItemRoot, DropMenuRoot, DropMenuFrame, DropMenuLayer, DropMenuScroll, DropMenuContent, DropMenuOptions, DropMenuOptionPart, DropMenuOptionCopy, DropMenuOptionLabel, DropMenuOptionTip, DropMenuItemFrame, DropMenuTitle, DropMenuTitleText, DropMenuArrow } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 单项筛选

在 `DropMenu` 中放置 `DropMenuItem`，通过 `options` 配置选项，`value` 和 `onChange` 管理选中值。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState<string | number>(0);

<DropMenu>
  <DropMenuItem
    value={value}
    onChange={(event) => {
      'background only';
      setValue(event.value);
    }}
    options={[
      { value: 0, label: '全部商品' },
      { value: 1, label: '新款商品' },
    ]}
  />
</DropMenu>
```

## 内容形态

### 自定义筛选内容

通过 `title` 设置菜单标题，子节点中放置自定义筛选内容。

```tsx
<DropMenu>
  <DropMenuItem title="筛选">
    <text>自定义筛选内容</text>
  </DropMenuItem>
</DropMenu>
```

## Attributes 属性

### DropMenu

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| zIndex | 浮层层级 | `number` | `12` |
| direction | 布局或展开方向 | `'down' \| 'up'` | `'down'` |
| topOffset | 顶部偏移 | `number` | `0` |
| modal | 是否显示遮罩 | `boolean` | `true` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| duration | 动画或显示时长，单位 ms | `number` | `200` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### DropMenuItem

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `DropMenuValue` | — |
| defaultValue | 非受控模式的初始值 | `DropMenuValue` | — |
| options | 选项配置 | `readonly DropMenuOption[]` | `[]` |
| disabled | 是否禁用 | `boolean` | `false` |
| title | 标题内容 | `string` | — |
| icon | 图标内容 | `string` | `'caret-down'` |
| iconSize | 图标尺寸 | `number` | `16` |
| iconName | 状态图标类型 | `string` | `'check'` |
| activeColor | 选中状态颜色 | `string` | — |
| beforeToggle | 切换前校验 | `(event: { status: boolean }) => boolean \| Promise<boolean>` | — |
| valueKey | 选项值字段名 | `string` | `'value'` |
| labelKey | 显示文案字段名 | `string` | `'label'` |
| tipKey | 选项说明字段名 | `string` | `'tip'` |
| popupClassName | 弹层类名 | `string` | `''` |
| popupStyle | 弹层样式 | `CSSProperties` | — |
| popupHeight | 弹层高度 | `string \| number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### DropMenuItemRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `DropMenuValue` | — |
| defaultValue | 非受控模式的初始值 | `DropMenuValue` | — |
| options | 选项配置 | `readonly DropMenuOption[]` | `[]` |
| disabled | 是否禁用 | `boolean` | `false` |
| title | 标题内容 | `string` | — |
| icon | 图标内容 | `string` | `'caret-down'` |
| iconSize | 图标尺寸 | `number` | `16` |
| iconName | 状态图标类型 | `string` | `'check'` |
| activeColor | 选中状态颜色 | `string` | — |
| beforeToggle | 切换前校验 | `(event: { status: boolean }) => boolean \| Promise<boolean>` | — |
| valueKey | 选项值字段名 | `string` | `'value'` |
| labelKey | 显示文案字段名 | `string` | `'label'` |
| tipKey | 选项说明字段名 | `string` | `'tip'` |
| popupClassName | 弹层类名 | `string` | `''` |
| popupStyle | 弹层样式 | `CSSProperties` | — |
| popupHeight | 弹层高度 | `string \| number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

### DropMenuRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| zIndex | 浮层层级 | `number` | `12` |
| direction | 布局或展开方向 | `'down' \| 'up'` | `'down'` |
| topOffset | 顶部偏移 | `number` | `0` |
| modal | 是否显示遮罩 | `boolean` | `true` |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| duration | 动画或显示时长，单位 ms | `number` | `200` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |
| children | 自定义内容 | `ReactNode` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| DropMenuFrame | ViewPartProps |
| DropMenuLayer | ViewPartProps |
| DropMenuScroll | ScrollPartProps |
| DropMenuContent | ViewPartProps |
| DropMenuOptions | ViewPartProps |
| DropMenuOptionPart | ViewPartProps |
| DropMenuOptionCopy | ViewPartProps |
| DropMenuOptionLabel | TextPartProps |
| DropMenuOptionTip | TextPartProps |
| DropMenuItemFrame | ViewPartProps |
| DropMenuTitle | ViewPartProps |
| DropMenuTitleText | TextPartProps |
| DropMenuArrow | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| DropMenuItem.onChange | 值发生变化时触发 | (event: { value: DropMenuValue; selectedItem: DropMenuOption }) => void |
| DropMenuItem.onOpen | 打开时触发 | () => void |
| DropMenuItem.onOpened | 对应操作发生时触发 | () => void |
| DropMenuItem.onClose | 关闭时触发 | () => void |
| DropMenuItem.onClosed | 对应操作发生时触发 | () => void |
| DropMenuItemRoot.onChange | 值发生变化时触发 | (event: { value: DropMenuValue; selectedItem: DropMenuOption }) => void |
| DropMenuItemRoot.onOpen | 打开时触发 | () => void |
| DropMenuItemRoot.onOpened | 对应操作发生时触发 | () => void |
| DropMenuItemRoot.onClose | 关闭时触发 | () => void |
| DropMenuItemRoot.onClosed | 对应操作发生时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| DropMenu.children | 自定义内容 | ReactNode |
| DropMenuItem.children | 自定义内容 | ReactNode |
| DropMenuItemRoot.children | 自定义内容 | ReactNode |
| DropMenuItemRoot.render | 自定义区域内容 | (state: DropMenuItemRootState) => ReactNode |
| DropMenuRoot.children | 自定义内容 | ReactNode |
| DropMenuRoot.render | 自定义区域内容 | (state: DropMenuRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| getShowPop | 调用实例方法 | () => boolean |
| open | 打开面板 | () => void |
| close | 关闭面板 | () => void |
| toggle | 调用实例方法 | () => void |

## 数据类型

```tsx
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

export type DropMenuValue = string | number;

export type DropMenuOption = Record<string, unknown>;

export type DropMenuItemRootState = NonNullable<
  ReturnType<typeof useDropMenuItemController>
>;

export type DropMenuRootState = NonNullable<
  ReturnType<typeof useDropMenuController>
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
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-light-display` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-auxiliary` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[DropMenu 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuItem 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuItemRoot 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuRoot 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuFrame 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuLayer 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuScroll 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuContent 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuOptions 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuOptionPart 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuOptionCopy 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuOptionLabel 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuOptionTip 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuItemFrame 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuTitle 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuTitleText 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [DropMenuArrow 组件源码](./sources/drop-menu/DropMenu.tsx.txt) · [示例源码](./sources/drop-menu/demo.tsx.txt) · [文档源码](./sources/drop-menu/docs.md.txt)
