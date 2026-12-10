# Search 搜索框

搜索框用于输入关键字并触发搜索，支持清空、取消、聚焦和自定义操作区域。悬浮搜索框可用 `effect="glass"`，玻璃背板包住输入区和字段内插槽。

```tsx
import { Search } from '@daisu-ui/ui';
import { SearchRoot, SearchGlyph, SearchFrame, SearchBlock, SearchOutline, SearchPrefix, SearchField, SearchEditArea, SearchCover, SearchPlaceholder, SearchClear, SearchInputSuffix, SearchSuffix, SearchCancel } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 受控搜索

通过 `value` 和 `onChange` 管理关键词，事件中的 `value` 为当前输入内容。

```tsx
import { useState } from '@lynx-js/react';

const [value, setValue] = useState('');

<Search
  value={value}
  onChange={(event) => {
    'background only';
    setValue(event.value);
  }}
  placeholder="请输入关键词"
/>
```

## 组件状态

### 禁用搜索

设置 `disabled` 禁止编辑搜索内容。

```tsx
<Search value="搜索内容" disabled />
```

## 内容形态

### 输入提示

通过 `placeholder` 设置搜索框的占位提示。

```tsx
<Search placeholder="搜索商品、品牌" />
```

## Attributes 属性

### Search

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `string` | — |
| defaultValue | 非受控模式的初始值 | `string` | `''` |
| type | 类型 | `InputProps['type']` | `'text'` |
| placeholder | 占位内容或输入提示 | `string` | — |
| cancelTxt | 取消文案 | `string` | — |
| variant | 外观变体 | `'plain' \| 'filled' \| 'light'` | `'plain'` |
| hideCancel | 是否隐藏取消按钮 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | `false` |
| maxlength | 最大输入长度，-1 表示不限制 | `number \| string` | `-1` |
| placeholderLeft | 占位区左侧内容 | `boolean` | `false` |
| focus | 是否获取输入焦点 | `boolean` | — |
| focusWhenClear | 清空后是否自动聚焦 | `boolean` | `false` |
| placeholderColor | 占位文字颜色 | `string` | — |
| prefix | 前置内容 | `ReactNode` | — |
| inputSuffix | inputSuffix 配置 | `ReactNode` | — |
| suffix | 后置内容 | `ReactNode` | — |
| inputClassName | 输入区域类名 | `string` | `''` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

### SearchRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| value | 当前值；传入后由调用方更新 | `string` | — |
| defaultValue | 非受控模式的初始值 | `string` | `''` |
| type | 类型 | `InputProps['type']` | `'text'` |
| placeholder | 占位内容或输入提示 | `string` | — |
| cancelTxt | 取消文案 | `string` | — |
| variant | 外观变体 | `'plain' \| 'filled' \| 'light'` | `'plain'` |
| hideCancel | 是否隐藏取消按钮 | `boolean` | `false` |
| disabled | 是否禁用 | `boolean` | `false` |
| maxlength | 最大输入长度，-1 表示不限制 | `number \| string` | `-1` |
| placeholderLeft | 占位区左侧内容 | `boolean` | `false` |
| focus | 是否获取输入焦点 | `boolean` | — |
| focusWhenClear | 清空后是否自动聚焦 | `boolean` | `false` |
| placeholderColor | 占位文字颜色 | `string` | — |
| prefix | 前置内容 | `ReactNode` | — |
| inputSuffix | inputSuffix 配置 | `ReactNode` | — |
| suffix | 后置内容 | `ReactNode` | — |
| inputClassName | 输入区域类名 | `string` | `''` |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| SearchGlyph | ViewPartProps |
| SearchFrame | ViewPartProps |
| SearchBlock | ViewPartProps |
| SearchOutline | ViewPartProps |
| SearchPrefix | ViewPartProps |
| SearchField | ViewPartProps |
| SearchEditArea | ViewPartProps |
| SearchCover | ViewPartProps |
| SearchPlaceholder | TextPartProps |
| SearchClear | ViewPartProps |
| SearchInputSuffix | ViewPartProps |
| SearchSuffix | ViewPartProps |
| SearchCancel | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Search.onChange | 值发生变化时触发 | (event: { value: string }) => void |
| Search.onSearch | 对应操作发生时触发 | (event: { value: string }) => void |
| Search.onCancel | 取消操作时触发 | (event: { value: string }) => void |
| Search.onClear | 清空内容时触发 | () => void |
| Search.onFocus | 获得焦点时触发 | (event: TextFieldEvent) => void |
| Search.onBlur | 失去焦点时触发 | (event: TextFieldEvent) => void |
| Search.onTap | 点击时触发 | () => void |
| SearchRoot.onChange | 值发生变化时触发 | (event: { value: string }) => void |
| SearchRoot.onSearch | 对应操作发生时触发 | (event: { value: string }) => void |
| SearchRoot.onCancel | 取消操作时触发 | (event: { value: string }) => void |
| SearchRoot.onClear | 清空内容时触发 | () => void |
| SearchRoot.onFocus | 获得焦点时触发 | (event: TextFieldEvent) => void |
| SearchRoot.onBlur | 失去焦点时触发 | (event: TextFieldEvent) => void |
| SearchRoot.onTap | 点击时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Search.prefix | 前置内容 | ReactNode |
| Search.inputSuffix | 自定义区域内容 | ReactNode |
| Search.suffix | 后置内容 | ReactNode |
| SearchRoot.prefix | 前置内容 | ReactNode |
| SearchRoot.inputSuffix | 自定义区域内容 | ReactNode |
| SearchRoot.suffix | 后置内容 | ReactNode |
| SearchRoot.render | 自定义区域内容 | (state: SearchRootState) => ReactNode |

## Methods 方法

通过 ref 获取组件实例。

| 方法 | 说明 | 类型 |
| --- | --- | --- |
| focus | 获得焦点 | () => void |
| blur | 失去焦点 | () => void |
| setSelectionRange | 调用实例方法 | (start: number, end: number) => void |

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

export type TextFieldEvent = {
  value: string;
  selectionStart?: number;
  selectionEnd?: number;
  isComposing?: boolean;
};

export type SearchRootState = NonNullable<
  ReturnType<typeof useSearchController>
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
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-dark-display` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-form-font-size` | 共享主题 |
| `--cso-ui-form-line-height` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-36` | 共享主题 |
| `--cso-ui-light-display` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text-placeholder` | 共享主题 |
| `--cso-ui-textfield-font-size` | 共享主题 |
| `--cso-ui-textfield-line-height` | 共享主题 |

## 源代码

[Search 组件源码](./sources/search/Search.tsx.txt) · [SearchRoot 组件源码](./sources/search/Search.tsx.txt) · [SearchGlyph 组件源码](./sources/search/Search.tsx.txt) · [SearchFrame 组件源码](./sources/search/Search.tsx.txt) · [SearchBlock 组件源码](./sources/search/Search.tsx.txt) · [SearchOutline 组件源码](./sources/search/Search.tsx.txt) · [SearchPrefix 组件源码](./sources/search/Search.tsx.txt) · [SearchField 组件源码](./sources/search/Search.tsx.txt) · [SearchEditArea 组件源码](./sources/search/Search.tsx.txt) · [SearchCover 组件源码](./sources/search/Search.tsx.txt) · [SearchPlaceholder 组件源码](./sources/search/Search.tsx.txt) · [SearchClear 组件源码](./sources/search/Search.tsx.txt) · [SearchInputSuffix 组件源码](./sources/search/Search.tsx.txt) · [SearchSuffix 组件源码](./sources/search/Search.tsx.txt) · [SearchCancel 组件源码](./sources/search/Search.tsx.txt) · [示例源码](./sources/search/demo.tsx.txt) · [文档源码](./sources/search/docs.md.txt)
