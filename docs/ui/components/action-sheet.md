# ActionSheet 动作面板

动作面板从底部展示操作选项，支持列表、宫格面板、取消和自定义内容。`effect="glass"` 给面板背板应用较厚的玻璃材质。

```tsx
import { ActionSheet } from '@daisu-ui/ui';
import { ActionSheetRoot, ActionSheetHeader, ActionSheetTitle, ActionSheetPanels, ActionSheetPanelRow, ActionSheetPanelPart, ActionSheetPanelIcon, ActionSheetPanelImage, ActionSheetPanelTitle, ActionSheetActionPart, ActionSheetLine, ActionSheetName, ActionSheetDescription, ActionSheetCancelWrap, ActionSheetCancel, ActionSheetPanelScroll } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 操作列表

通过 `actions` 设置操作项，`show` 控制面板显示，`onSelect` 获取选中的操作。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [show, setShow] = useState(false);

<Button
  label="更多操作"
  onTap={() => {
    'background only';
    setShow(true);
  }}
/>
<ActionSheet
  show={show}
  onChange={setShow}
  title="请选择操作"
  actions={[{ name: '收藏' }, { name: '分享' }]}
  cancelText="取消"
  onSelect={(selection) => {
    'background only';
    console.log(selection);
  }}
/>
```

## 组件样式

### 面板标题

通过 `title` 设置标题，通过 `cancelText` 设置取消按钮文案。

```tsx
<ActionSheet
  show={false}
  title="更多操作"
  cancelText="取消"
  actions={[{ name: '查看详情' }]}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。用户选择可用操作项时反馈；关闭、取消、disabled和loading不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<ActionSheet actions={[{ name: '操作' }]} enableHapticFeedback />
```

## Attributes 属性

### ActionSheet

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| zIndex | 对应 Popup 参数 | `number` | — |
| rootPortal | 原生 Portal，需要 RootPortalHost | `boolean` | — |
| show | 受控显示 | `boolean` | `false` |
| duration | 对应 Popup 参数 | `number` | — |
| closeOnClickModal | 选择 / 点击遮罩后请求关闭 | `boolean` | — |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| safeAreaInsetBottom | 宿主安全区数值，px | `boolean` | `true` |
| safeAreaBottom | 宿主安全区数值，px | `number` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| lazyRender | 对应 Popup 参数 | `boolean` | — |
| closeButtonEffect | 关闭按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | — |
| closeButtonGlass | closeButtonGlass 配置 | `ButtonGlassOptions` | — |
| actions | {name?,description?,color?,disabled?,loading?}[] | `readonly ActionSheetAction[]` | `[]` |
| panels | 一维 Panel[] / 二维 Panel[][]；有 panels 时优先显示 | `readonly ActionSheetPanel[] \| readonly (readonly ActionSheetPanel[])[]` | `[]` |
| title | 标题 / 取消按钮文案 | `string` | — |
| cancelText | 标题 / 取消按钮文案 | `string` | — |
| closeOnClickAction | 选择 / 点击遮罩后请求关闭 | `boolean` | `true` |
| children | 自定义内容优先于 actions/panels | `ReactNode` | — |
| titleClassName | 自定义样式 | `string` | `''` |
| className | 自定义样式 | `string` | `''` |
| style | 自定义样式 | `CSSProperties` | — |

### ActionSheetRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| zIndex | 对应 Popup 参数 | `number` | — |
| rootPortal | 原生 Portal，需要 RootPortalHost | `boolean` | — |
| show | 受控显示 | `boolean` | `false` |
| duration | 对应 Popup 参数 | `number` | — |
| closeOnClickModal | 选择 / 点击遮罩后请求关闭 | `boolean` | — |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| safeAreaInsetBottom | 宿主安全区数值，px | `boolean` | `true` |
| safeAreaBottom | 宿主安全区数值，px | `number` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| lazyRender | 对应 Popup 参数 | `boolean` | — |
| closeButtonEffect | 关闭按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | — |
| closeButtonGlass | closeButtonGlass 配置 | `ButtonGlassOptions` | — |
| actions | {name?,description?,color?,disabled?,loading?}[] | `readonly ActionSheetAction[]` | `[]` |
| panels | 一维 Panel[] / 二维 Panel[][]；有 panels 时优先显示 | `readonly ActionSheetPanel[] \| readonly (readonly ActionSheetPanel[])[]` | `[]` |
| title | 标题 / 取消按钮文案 | `string` | — |
| cancelText | 标题 / 取消按钮文案 | `string` | — |
| closeOnClickAction | 选择 / 点击遮罩后请求关闭 | `boolean` | `true` |
| children | 自定义内容优先于 actions/panels | `ReactNode` | — |
| titleClassName | 自定义样式 | `string` | `''` |
| className | 自定义样式 | `string` | `''` |
| style | 自定义样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| ActionSheetHeader | ViewPartProps |
| ActionSheetTitle | TextPartProps |
| ActionSheetPanels | ViewPartProps |
| ActionSheetPanelRow | ViewPartProps |
| ActionSheetPanelPart | ViewPartProps |
| ActionSheetPanelIcon | ViewPartProps |
| ActionSheetPanelImage | ImagePartProps |
| ActionSheetPanelTitle | TextPartProps |
| ActionSheetActionPart | ViewPartProps |
| ActionSheetLine | ViewPartProps |
| ActionSheetName | TextPartProps |
| ActionSheetDescription | TextPartProps |
| ActionSheetCancelWrap | ViewPartProps |
| ActionSheetCancel | ViewPartProps |
| ActionSheetPanelScroll | ScrollPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| ActionSheet.onChange | 受控显示 | (show: boolean) => void |
| ActionSheet.onAfterLeave | 动画生命周期 | () => void |
| ActionSheet.onEnter | 动画生命周期 | () => void |
| ActionSheet.onAfterEnter | 动画生命周期 | () => void |
| ActionSheet.onLeave | 动画生命周期 | () => void |
| ActionSheet.onClickModal | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheet.onClose | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheet.onCancel | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheet.onSelect | actions/单行面板：{item,index}；多行：{item,rowIndex,colIndex} | (selection: ActionSheetSelection) => void |
| ActionSheetRoot.onChange | 受控显示 | (show: boolean) => void |
| ActionSheetRoot.onAfterLeave | 动画生命周期 | () => void |
| ActionSheetRoot.onEnter | 动画生命周期 | () => void |
| ActionSheetRoot.onAfterEnter | 动画生命周期 | () => void |
| ActionSheetRoot.onLeave | 动画生命周期 | () => void |
| ActionSheetRoot.onClickModal | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheetRoot.onClose | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheetRoot.onCancel | 取消 / 请求关闭 / 点击遮罩 | () => void |
| ActionSheetRoot.onSelect | actions/单行面板：{item,index}；多行：{item,rowIndex,colIndex} | (selection: ActionSheetSelection) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| ActionSheet.children | 自定义内容优先于 actions/panels | ReactNode |
| ActionSheet.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| ActionSheetRoot.children | 自定义内容优先于 actions/panels | ReactNode |
| ActionSheetRoot.renderClose | 自定义区域内容 | (close: () => void) => ReactNode |
| ActionSheetRoot.render | 自定义区域内容 | (state: ActionSheetRootState) => ReactNode |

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

export type ActionSheetAction = {
  name?: string;
  description?: string;
  color?: string;
  disabled?: boolean;
  loading?: boolean;
};

export type ActionSheetPanel = {
  icon?: IconName | ReactNode;
  image?: string;
  title: string;
  color?: string;
  disabled?: boolean;
};

export type ActionSheetSelection =
  | { item: ActionSheetAction; index: number }
  | { item: ActionSheetPanel; index: number }
  | { item: ActionSheetPanel; rowIndex: number; colIndex: number };

export type ActionSheetRootState = NonNullable<
  ReturnType<typeof useActionSheetController>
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
| `--cso-ui-body-l-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-auxiliary` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |
| `--cso-ui-title-s-font-size` | 共享主题 |
| `--cso-ui-title-s-font-weight` | 共享主题 |

## 源代码

[ActionSheet 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetRoot 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetHeader 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetTitle 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanels 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelRow 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelPart 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelIcon 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelImage 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelTitle 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetActionPart 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetLine 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetName 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetDescription 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetCancelWrap 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetCancel 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [ActionSheetPanelScroll 组件源码](./sources/action-sheet/ActionSheet.tsx.txt) · [示例源码](./sources/action-sheet/demo.tsx.txt) · [文档源码](./sources/action-sheet/docs.md.txt)
