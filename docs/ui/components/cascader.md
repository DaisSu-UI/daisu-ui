# Cascader 级联选择

级联选择器适合省市区、分类等层级数据，支持逐级选择、按路径多选和异步加载。通过 renderSheet 可将内容接入已有的弹窗外壳，外壳需要透传显示状态、关闭回调和退出动画完成回调，并允许内容收缩。通过 listClassName 和 optionDivider 可沿用选项卡片样式和行间分割线。多选面板默认固定为520px，通过--cso-ui-cascader-panel-height配置，不包含外壳标题与安全区；外壳最大高度不足时允许整体收缩。未选中时不挂载已选摘要，选中后显示可移除的圆角标签，并由中间列表让出对应高度；清空后列表恢复，弹窗顶部与确认按钮不跳动。确认底栏不收缩，列表单独滚动。下钻箭头默认使用 icon_tertiary 并靠行内右侧内容边缘对齐，箭头属于整行点击入口，不单独缩小点击区域。内容外距、底栏水平外距、页签间距及背景分别通过 --cso-ui-cascader-content-inset、--cso-ui-cascader-footer-inset、--cso-ui-cascader-tabs-gap、--cso-ui-cascader-tabs-background 设置；显式 --cso-ui-cascader-arrow-color 优先于默认箭头色。

```tsx
import { Cascader } from '@daisu-ui/ui';
import { CascaderRoot, CascaderConfirm, CascaderContent, CascaderScroll, CascaderOptionPart, CascaderOptionContent, CascaderOptionLabel, CascaderTip, CascaderLoading } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 层级选择

通过 `options` 配置层级数据，子级放在 `children` 中，`visible` 控制面板显示。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [visible, setVisible] = useState(false);

<Button
  label="选择地区"
  onTap={() => {
    'background only';
    setVisible(true);
  }}
/>
<Cascader
  visible={visible}
  onVisibleChange={setVisible}
  options={[
    {
      value: 'zj',
      label: '浙江',
      children: [{ value: 'hz', label: '杭州' }],
    },
  ]}
/>
```

## 组件样式

### 自定义标题

通过 `title` 设置级联面板标题。

```tsx
<Cascader
  visible={false}
  title="选择分类"
  options={[{ value: 'book', label: '图书' }]}
/>
```

## 组件类型

### 按路径多选

点父级名称或右侧箭头进入下一级。开启 checkStrictly 后，可通过左侧复选框勾选任意层级，确认时一起返回所选路径。异步数据需用 isLeaf 标记叶子。

```tsx
import type { CascaderOption } from '@daisu-ui/ui';

const [visible, setVisible] = useState(false);

const [selected, setSelected] = useState<
  readonly (readonly CascaderOption[])[]
>([]);

<Button
  label="选择合作区域"
  onTap={() => {
    'background only';
    setVisible(true);
  }}
/>
<Cascader
  visible={visible}
  onVisibleChange={setVisible}
  title="选择合作区域"
  multiple
  checkStrictly
  selectedPaths={selected}
  onConfirmMultiple={setSelected}
  options={[
    {
      value: 'zj',
      text: '浙江省',
      children: [{ value: 'hz', text: '杭州市' }],
    },
  ]}
/>
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认true，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。选择不同父级时反馈；叶子自动确认等待beforeConfirm通过；异步加载失效、禁用、重复选择不反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Cascader options={[{ value: 'a', label: '选项A' }]} enableHapticFeedback />
```

## Attributes 属性

### Cascader

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| valueKey | 选项值字段名 | `string` | — |
| textKey | 文字字段名 | `string` | — |
| childrenKey | 子节点字段名 | `string` | — |
| tipKey | 选项说明字段名 | `string` | — |
| isLeafKey | 叶子节点字段名 | `string` | — |
| value | 当前值；传入后由调用方更新 | `CascaderValue` | — |
| options | 选项配置 | `readonly CascaderInput[]` | — |
| visible | 是否显示选择面板 | `boolean` | — |
| title | 标题内容 | `string` | — |
| placeholder | 占位内容或输入提示 | `string` | — |
| checkStrictly | 是否允许选择中间层级 | `boolean` | `false` |
| multiple | 是否按路径多选 | `boolean` | `false` |
| selectedPaths | 多选模式的初始已选路径，打开时读取 | `readonly (readonly CascaderOption[])[]` | — |
| confirmText | 确认文案 | `string` | — |
| lazyLoad | 异步加载下一级数据 | `CascaderLazyLoad` | — |
| beforeConfirm | 确认前校验 | `(value: CascaderScalar, options: CascaderOption[]) => boolean \| Promise<boolean>` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| loadingColor | 加载指示器颜色 | `string` | `'var(--cso-ui-primary)'` |
| lineTheme | 标签指示线外观 | `TabsLineTheme` | — |
| lineWidth | 指示线宽度 | `number \| string` | — |
| lineHeight | 行高或指示线高度 | `number \| string` | — |
| listClassName | listClassName 配置 | `string` | — |
| optionDivider | optionDivider 配置 | `boolean` | — |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `true` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `100` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### CascaderRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `true` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| valueKey | 选项值字段名 | `string` | — |
| textKey | 文字字段名 | `string` | — |
| childrenKey | 子节点字段名 | `string` | — |
| tipKey | 选项说明字段名 | `string` | — |
| isLeafKey | 叶子节点字段名 | `string` | — |
| value | 当前值；传入后由调用方更新 | `CascaderValue` | — |
| options | 选项配置 | `readonly CascaderInput[]` | — |
| visible | 是否显示选择面板 | `boolean` | — |
| title | 标题内容 | `string` | — |
| placeholder | 占位内容或输入提示 | `string` | — |
| checkStrictly | 是否允许选择中间层级 | `boolean` | `false` |
| multiple | 是否按路径多选 | `boolean` | `false` |
| selectedPaths | 多选模式的初始已选路径，打开时读取 | `readonly (readonly CascaderOption[])[]` | — |
| confirmText | 确认文案 | `string` | — |
| lazyLoad | 异步加载下一级数据 | `CascaderLazyLoad` | — |
| beforeConfirm | 确认前校验 | `(value: CascaderScalar, options: CascaderOption[]) => boolean \| Promise<boolean>` | — |
| disabled | 是否禁用 | `boolean` | — |
| loading | 加载状态或自定义加载内容 | `boolean` | `false` |
| loadingColor | 加载指示器颜色 | `string` | `'var(--cso-ui-primary)'` |
| lineTheme | 标签指示线外观 | `TabsLineTheme` | — |
| lineWidth | 指示线宽度 | `number \| string` | — |
| lineHeight | 行高或指示线高度 | `number \| string` | — |
| listClassName | listClassName 配置 | `string` | — |
| optionDivider | optionDivider 配置 | `boolean` | — |
| closeOnClickModal | 点击遮罩是否关闭 | `boolean` | `true` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| rootPortal | 挂载到 RootPortalHost；使用前需配置宿主 | `boolean` | `false` |
| safeAreaInsetBottom | 是否预留底部安全区 | `boolean` | `true` |
| safeAreaBottom | 底部安全区高度 | `number` | `0` |
| zIndex | 浮层层级 | `number` | `100` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| CascaderConfirm | ViewPartProps |
| CascaderContent | ViewPartProps |
| CascaderScroll | ScrollPartProps |
| CascaderOptionPart | ViewPartProps |
| CascaderOptionContent | ViewPartProps |
| CascaderOptionLabel | TextPartProps |
| CascaderTip | TextPartProps |
| CascaderLoading | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Cascader.onVisibleChange | 面板显示状态变化时触发 | (visible: boolean) => void |
| Cascader.onConfirmMultiple | 对应操作发生时触发 | (paths: readonly (readonly CascaderOption[])[]) => void |
| Cascader.onChange | 值发生变化时触发 | (event: CascaderSelection) => void |
| Cascader.onConfirm | 确认选择时触发 | (event: CascaderSelection) => void |
| Cascader.onClose | 关闭时触发 | () => void |
| Cascader.onAfterLeave | 离开动画完成时触发 | () => void |
| Cascader.onCancel | 取消操作时触发 | () => void |
| Cascader.onOpen | 打开时触发 | () => void |
| Cascader.onLoadError | 对应操作发生时触发 | (error: unknown) => void |
| CascaderRoot.onVisibleChange | 面板显示状态变化时触发 | (visible: boolean) => void |
| CascaderRoot.onConfirmMultiple | 对应操作发生时触发 | (paths: readonly (readonly CascaderOption[])[]) => void |
| CascaderRoot.onChange | 值发生变化时触发 | (event: CascaderSelection) => void |
| CascaderRoot.onConfirm | 确认选择时触发 | (event: CascaderSelection) => void |
| CascaderRoot.onClose | 关闭时触发 | () => void |
| CascaderRoot.onAfterLeave | 离开动画完成时触发 | () => void |
| CascaderRoot.onCancel | 取消操作时触发 | () => void |
| CascaderRoot.onOpen | 打开时触发 | () => void |
| CascaderRoot.onLoadError | 对应操作发生时触发 | (error: unknown) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Cascader.renderSheet | 自定义区域内容 | (sheet: CascaderSheet) => ReactNode |
| CascaderRoot.renderSheet | 自定义区域内容 | (sheet: CascaderSheet) => ReactNode |
| CascaderRoot.render | 自定义区域内容 | (state: CascaderRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| open | 打开面板 | () => void |
| close | 关闭面板 | () => void |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type CascaderValue = CascaderScalar | readonly CascaderScalar[];

export type CascaderOption = {
  value: CascaderScalar;
  text: string;
  children?: readonly CascaderOption[];
  disabled?: boolean;
  tip?: string;
  isLeaf?: boolean;
  [key: string]: unknown;
};

export type CascaderLazyLoad = (
  option: CascaderOption | null,
  tabIndex: number,
  resolve: (options: readonly CascaderInput[]) => void,
) => void | Promise<void>;

export type CascaderSelection = {
  value: CascaderValue;
  selectedOptions: CascaderOption[];
};

export type TabsLineTheme = 'normal' | 'text' | 'underline' | 'dot';

export type CascaderSheet = {
  show: boolean;
  title: string;
  onClose: () => void;
  onAfterLeave?: () => void;
  closeOnClickModal: boolean;
  backdropBlur?: number;
  children: ReactNode;
};

export type CascaderRootState = NonNullable<
  ReturnType<typeof useCascaderController>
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
| `--cso-ui-body-l-font-weight` | 共享主题 |
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-cascader-content-inset` | 当前组件 |
| `--cso-ui-cascader-footer-inset` | 当前组件 |
| `--cso-ui-cascader-panel-height` | 当前组件 |
| `--cso-ui-cascader-tabs-background` | 当前组件 |
| `--cso-ui-cascader-tabs-gap` | 当前组件 |
| `--cso-ui-choice-font-size` | 共享主题 |
| `--cso-ui-choice-line-height` | 共享主题 |
| `--cso-ui-disabled-text` | 共享主题 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-form-font-size` | 共享主题 |
| `--cso-ui-form-line-height` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-22` | 共享主题 |
| `--cso-ui-length-32` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Cascader 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderRoot 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderConfirm 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderContent 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderScroll 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderOptionPart 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderOptionContent 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderOptionLabel 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderTip 组件源码](./sources/cascader/Cascader.tsx.txt) · [CascaderLoading 组件源码](./sources/cascader/Cascader.tsx.txt) · [示例源码](./sources/cascader/demo.tsx.txt) · [文档源码](./sources/cascader/docs.md.txt)
