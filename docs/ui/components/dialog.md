# Dialog 对话框

对话框用于确认操作、展示提醒或收集简单输入，支持异步确认与自定义内容。默认宽度为窗口减32px、上限400px，圆角32px；高度上限为扣除状态栏与底部安全区后的90%，长内容通过原生 scroll-view 滚动。3个及以上操作默认纵向排列，显式 actionLayout 优先，操作顺序和回调下标保持传入顺序。prompt 的草稿不会因父组件重新创建校验函数而清空；等待异步确认时继续编辑会取消旧确认，保留新草稿并需要再次确认。关闭、重开、卸载、外部输入或校验规则替换后，旧异步结果不提交。`effect="glass"` 支持直接传入，也可作为 `useDialog` 的调用选项，材质覆盖对话框背板。

```tsx
import { Dialog } from '@daisu-ui/ui';
import { DialogAction, DialogContainer, DialogBody, DialogHeading, DialogTitle, DialogMessage, DialogActions, DialogInputFrame, DialogError } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 消息提醒

将 `useDialog()` 返回的 `props` 绑定到 `Dialog`，调用 `alert()` 显示提醒，通过 `title` 和 `msg` 设置内容。

```tsx
import { useDialog, Button } from '@daisu-ui/ui';

const dialog = useDialog();

<Button
  label="显示提醒"
  onTap={() => {
    'background only';
    void dialog.alert({ title: '提示', msg: '操作已完成' });
  }}
/>
<Dialog {...dialog.props} />
```

### 确认操作

调用 `confirm()` 显示确认对话框，用户确认时 Promise 完成，取消时进入拒绝分支。

```tsx
const dialog = useDialog();

<Button
  label="删除"
  onTap={async () => {
    'background only';
    try {
      await dialog.confirm({
        title: '删除确认',
        msg: '确定删除这条记录吗？',
      });
      console.log('已确认');
    } catch {
      console.log('已取消');
    }
  }}
/>
<Dialog {...dialog.props} />
```

## 组件样式

### 按钮主题

设置 `theme="button"` 使用按钮样式的操作区。

```tsx
<Dialog show={false} title="操作确认" msg="请选择操作" theme="button" />
```

## Attributes 属性

### Dialog

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| effect | 材质效果，glass 启用玻璃态 | `ButtonEffect` | — |
| glass | 覆盖玻璃材质的模糊半径、色调和边框 | `ButtonGlassOptions` | — |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| closeIconColor | closeIconColor 配置 | `string` | — |
| closeButtonEffect | 关闭按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | — |
| closeButtonGlass | closeButtonGlass 配置 | `ButtonGlassOptions` | — |
| title | ReactNode 标题 / 纯文本正文 | `ReactNode` | — |
| msg | ReactNode 标题 / 纯文本正文 | `string` | — |
| type | alert/confirm/prompt | `'alert' \| 'confirm' \| 'prompt'` | — |
| theme | button/text；horizontal/vertical | `'button' \| 'text'` | — |
| actionLayout | button/text；horizontal/vertical | `'horizontal' \| 'vertical'` | — |
| actions | {text,action?:confirm/cancel/action,...公共ButtonProps}[]，优先于默认按钮 | `readonly DialogAction[]` | — |
| showCancelButton | 取消按钮 | `boolean` | — |
| confirmButtonText | 默认文案 | `string` | — |
| cancelButtonText | 默认文案 | `string` | — |
| confirmButtonProps | 部分DialogAction或string；null隐藏按钮 | `Partial<DialogAction> \| string \| null` | — |
| cancelButtonProps | 部分DialogAction或string；null隐藏按钮 | `Partial<DialogAction> \| string \| null` | — |
| inputValue | 初始值；{placeholder,maxlength,type,multiline,maxlines} | `string \| number` | — |
| inputProps | 初始值；{placeholder,maxlength,type,multiline,maxlines} | `DialogInputProps` | — |
| inputPattern | 正则 / (string)=>boolean或错误字符串 | `RegExp` | — |
| inputValidate | 正则 / (string)=>boolean或错误字符串 | `(value: string) => boolean \| string` | — |
| inputError | 校验提示 | `string` | — |
| showErr | 校验提示 | `boolean` | — |
| beforeConfirm | (string)=>boolean或Promise<boolean>；false拦截，异常显示可重试错误 | `(value: string) => boolean \| Promise<boolean>` | — |
| icon | 公共Icon名称/语义success、danger、warning、alert、info / 颜色 / 头图地址 | `string` | — |
| iconColor | 公共Icon名称/语义success、danger、warning、alert、info / 颜色 / 头图地址 | `string` | — |
| headerImage | 公共Icon名称/语义success、danger、warning、alert、info / 颜色 / 头图地址 | `string` | — |
| closeOnClickModal | 遮罩关闭 / 关闭按钮 | `boolean` | — |
| showClose | 遮罩关闭 / 关闭按钮 | `boolean` | — |
| zIndex | 层级 / 懒挂载 | `number` | — |
| lazyRender | 层级 / 懒挂载 | `boolean` | — |
| duration | 动画或显示时长，单位 ms | `number` | — |
| requestKey | useDialog内部请求编号，替换请求时使旧确认失效 | `number` | — |
| show | 受控显示 / 关闭请求 / {action,value,index?}结果 | `boolean` | — |
| rootPortal | 原生Portal，需Host | `boolean` | — |
| className | 自定义样式 | `string` | — |
| style | 自定义样式 | `CSSProperties` | — |
| children | 内容、头部、操作区；renderActions接收confirm/cancel/close/pending | `ReactNode` | — |
| header | 内容、头部、操作区；renderActions接收confirm/cancel/close/pending | `ReactNode` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| DialogAction | ViewPartProps |
| DialogContainer | ViewPartProps |
| DialogBody | ViewPartProps |
| DialogHeading | ViewPartProps |
| DialogTitle | TextPartProps |
| DialogMessage | TextPartProps |
| DialogActions | ViewPartProps |
| DialogInputFrame | ViewPartProps |
| DialogError | TextPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Dialog.onChange | 受控显示 / 关闭请求 / {action,value,index?}结果 | (show: boolean) => void |
| Dialog.onResult | 受控显示 / 关闭请求 / {action,value,index?}结果 | (result: DialogResult) => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Dialog.title | ReactNode 标题 / 纯文本正文 | ReactNode |
| Dialog.children | 内容、头部、操作区；renderActions接收confirm/cancel/close/pending | ReactNode |
| Dialog.header | 内容、头部、操作区；renderActions接收confirm/cancel/close/pending | ReactNode |
| Dialog.renderActions | 内容、头部、操作区；renderActions接收confirm/cancel/close/pending | (controls: { confirm: () => void; cancel: () => void; close: () => void; pending: boolean; }) => ReactNode |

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

export type DialogResult = {
  action: 'confirm' | 'cancel' | 'modal' | 'close' | 'action';
  value: string;
  index?: number;
};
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
| `--cso-ui-body-m-font-size` | 共享主题 |
| `--cso-ui-body-m-font-weight` | 共享主题 |
| `--cso-ui-canvas` | 共享主题 |
| `--cso-ui-corner-radius-level16` | 共享主题 |
| `--cso-ui-danger` | 共享主题 |
| `--cso-ui-danger-text` | 共享主题 |
| `--cso-ui-dialog-max-height` | 当前组件 |
| `--cso-ui-dialog-max-width` | 当前组件 |
| `--cso-ui-dialog-message-align` | 当前组件 |
| `--cso-ui-dialog-message-color` | 当前组件 |
| `--cso-ui-dialog-message-font-size` | 当前组件 |
| `--cso-ui-dialog-message-line-height` | 当前组件 |
| `--cso-ui-dialog-radius` | 当前组件 |
| `--cso-ui-dialog-width` | 当前组件 |
| `--cso-ui-font-12` | 共享主题 |
| `--cso-ui-font-20` | 共享主题 |
| `--cso-ui-font-secondary` | 共享主题 |
| `--cso-ui-length-18` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-length-40` | 共享主题 |
| `--cso-ui-length-48` | 共享主题 |
| `--cso-ui-length-80` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-popup-title-font-weight` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Dialog 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogAction 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogContainer 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogBody 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogHeading 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogTitle 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogMessage 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogActions 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogInputFrame 组件源码](./sources/dialog/Dialog.tsx.txt) · [DialogError 组件源码](./sources/dialog/Dialog.tsx.txt) · [示例源码](./sources/dialog/demo.tsx.txt) · [文档源码](./sources/dialog/docs.md.txt)
