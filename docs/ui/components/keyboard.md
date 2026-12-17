# Keyboard 虚拟键盘

虚拟键盘为数字、身份证和车牌等输入场景提供统一按键面板，输入结果由 value 管理。

```tsx
import { Keyboard } from '@daisu-ui/ui';
import { KeyboardRoot, KeyboardKeyWrap, KeyboardKeyPart, KeyboardFrame, KeyboardHeader, KeyboardTitle, KeyboardClose, KeyboardBody, KeyboardKeys, KeyboardSidebar } from '@daisu-ui/ui/primitives';
```

## 数字输入

### 限制小数位数

设置 `precision` 限制小数位数，`0` 只允许整数。输入小数点后禁用该键，达到上限后禁用数字键。剩余位数放不下 `00` 时，整键禁用。删除后按剩余位数恢复可用按键。

```tsx
<Keyboard
  visible
  mode="custom"
  extraKey={['.', '00']}
  precision={2}
  closeText="完成"
/>
```

## 基础用法

### 数字键盘

通过 `visible` 和 `onVisibleChange` 控制键盘显示，通过 `value` 和 `onChange` 管理输入内容。

```tsx
import { useState } from '@lynx-js/react';

import { Button } from '@daisu-ui/ui';

const [value, setValue] = useState('');

const [visible, setVisible] = useState(false);

<Button
  label="打开键盘"
  onTap={() => {
    'background only';
    setVisible(true);
  }}
/>
<Keyboard
  value={value}
  onChange={setValue}
  visible={visible}
  onVisibleChange={setVisible}
/>
```

## 组件样式

### 确认按钮

通过 `title` 设置键盘顶部提示，使用 `visible` 控制显示状态。

```tsx
<Keyboard visible={false} title="请输入金额" />
```

## 触感反馈

### 组件开关与反馈类型

enableHapticFeedback默认false，hapticFeedbackType默认selection（SlideVerify成功/失败例外见下文），可选light/medium/heavy。点击键区或右侧栏内可用的按键时请求一次反馈，输入达到长度上限时也可反馈。取消手势、空白占位、禁用或加载中的按键，以及点击标题栏关闭按钮或遮罩均不触发反馈。需通过ConfigProvider.hapticAdapter注入执行能力，受hapticFeedback全局开关、节流和宿主偏好控制；无适配器时安全跳过。业务交互不等待反馈完成，不在渲染或Effect触发。Demo已在根部注入适配器，Flutter默认震动关闭，需从设置开启；Explorer和不支持的浏览器安全降级。以上为Daisu项目适配，不将所有组件扩展宣称为华为同名API。

```tsx
<Keyboard visible enableHapticFeedback />
```

## Attributes 属性

### Keyboard

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| visible | 受控显示，收起和点外部通知 false | `boolean` | `false` |
| value | 受控或非受控输入值 | `string` | — |
| defaultValue | 受控或非受控输入值 | `string` | `''` |
| mode | default 数字、custom 右侧栏、car 车牌 | `KeyboardMode` | `'default'` |
| title | 字符串或 ReactNode 自定义标题 | `ReactNode` | — |
| extraKey | 默认布局一个额外键；custom 最多两个（如 ['00', '.']） | `string \| readonly string[]` | — |
| maxlength | 字符数上限；多字符额外键按剩余容量截断 | `number` | — |
| precision | 小数精度 | `number` | — |
| showDeleteKey | 数字布局显示删除键、自定义删除文字；车牌布局始终有删除键 | `boolean` | `true` |
| deleteText | 数字布局显示删除键、自定义删除文字；车牌布局始终有删除键 | `string` | `''` |
| closeText | 默认布局头部关闭按钮，custom 右侧完成键；loading 禁止完成 | `string` | `''` |
| closeButtonLoading | 默认布局头部关闭按钮，custom 右侧完成键；loading 禁止完成 | `boolean` | `false` |
| randomKeyOrder | 每次打开或切换此配置时重新打乱 1–9，0 固定 | `boolean` | `false` |
| carLang | zh 省份 / en 数字字母，受控语言由调用方更新 | `CarKeyboardLang` | — |
| autoSwitchLang | 仅未传 carLang 时，首字符切英文、删空恢复省份 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | — |
| modal | 是否显示深色遮罩；false 时外部点击区透明 | `boolean` | `false` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| hideOnClickOutside | 是否提供点外部收起区域；false 时无 Overlay | `boolean` | `true` |
| lockScroll | 复用 Popup 的原生手势拦截，不锁定 Flutter 外部滚动 | `boolean` | `true` |
| safeAreaInsetBottom | 显式传入宿主安全区 px；不猜测设备底部高度 | `boolean` | `true` |
| safeAreaBottom | 显式传入宿主安全区 px；不猜测设备底部高度 | `number` | `0` |
| zIndex | 弹层层级及可选根节点挂载 | `number` | `100` |
| rootPortal | 弹层层级及可选根节点挂载 | `boolean` | `false` |
| disabled | 禁止输入；未显式指定时继承 FormItem 禁用 | `boolean` | — |
| className | 键盘内容容器样式 | `string` | `''` |
| style | 键盘内容容器样式 | `CSSProperties` | — |

### KeyboardRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| enableHapticFeedback | 组件触感开关，默认值见各组件说明；全局及宿主关闭优先。 | `boolean` | `false` |
| hapticFeedbackType | 语义反馈类型，默认selection。 | `HapticFeedbackType` | — |
| visible | 受控显示，收起和点外部通知 false | `boolean` | `false` |
| value | 受控或非受控输入值 | `string` | — |
| defaultValue | 受控或非受控输入值 | `string` | `''` |
| mode | default 数字、custom 右侧栏、car 车牌 | `KeyboardMode` | `'default'` |
| title | 字符串或 ReactNode 自定义标题 | `ReactNode` | — |
| extraKey | 默认布局一个额外键；custom 最多两个（如 ['00', '.']） | `string \| readonly string[]` | — |
| maxlength | 字符数上限；多字符额外键按剩余容量截断 | `number` | — |
| precision | 小数精度 | `number` | — |
| showDeleteKey | 数字布局显示删除键、自定义删除文字；车牌布局始终有删除键 | `boolean` | `true` |
| deleteText | 数字布局显示删除键、自定义删除文字；车牌布局始终有删除键 | `string` | `''` |
| closeText | 默认布局头部关闭按钮，custom 右侧完成键；loading 禁止完成 | `string` | `''` |
| closeButtonLoading | 默认布局头部关闭按钮，custom 右侧完成键；loading 禁止完成 | `boolean` | `false` |
| randomKeyOrder | 每次打开或切换此配置时重新打乱 1–9，0 固定 | `boolean` | `false` |
| carLang | zh 省份 / en 数字字母，受控语言由调用方更新 | `CarKeyboardLang` | — |
| autoSwitchLang | 仅未传 carLang 时，首字符切英文、删空恢复省份 | `boolean` | `false` |
| duration | 动画或显示时长，单位 ms | `number` | — |
| modal | 是否显示深色遮罩；false 时外部点击区透明 | `boolean` | `false` |
| backdropBlur | 蒙层后方的模糊半径（px），默认 0。 | `number` | — |
| hideOnClickOutside | 是否提供点外部收起区域；false 时无 Overlay | `boolean` | `true` |
| lockScroll | 复用 Popup 的原生手势拦截，不锁定 Flutter 外部滚动 | `boolean` | `true` |
| safeAreaInsetBottom | 显式传入宿主安全区 px；不猜测设备底部高度 | `boolean` | `true` |
| safeAreaBottom | 显式传入宿主安全区 px；不猜测设备底部高度 | `number` | `0` |
| zIndex | 弹层层级及可选根节点挂载 | `number` | `100` |
| rootPortal | 弹层层级及可选根节点挂载 | `boolean` | `false` |
| disabled | 禁止输入；未显式指定时继承 FormItem 禁用 | `boolean` | — |
| className | 键盘内容容器样式 | `string` | `''` |
| style | 键盘内容容器样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| KeyboardKeyWrap | ViewPartProps |
| KeyboardKeyPart | ViewPartProps |
| KeyboardFrame | ViewPartProps |
| KeyboardHeader | ViewPartProps |
| KeyboardTitle | ViewPartProps |
| KeyboardClose | ViewPartProps |
| KeyboardBody | ViewPartProps |
| KeyboardKeys | ViewPartProps |
| KeyboardSidebar | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Keyboard.onVisibleChange | 受控显示，收起和点外部通知 false | (visible: boolean) => void |
| Keyboard.onChange | 值发生变化时触发 | (value: string) => void |
| Keyboard.onCarLangChange | zh 省份 / en 数字字母，受控语言由调用方更新 | (lang: CarKeyboardLang) => void |
| Keyboard.onInput | 原生输入事件 | (key: string) => void |
| Keyboard.onDelete | 对应操作发生时触发 | () => void |
| Keyboard.onClose | 关闭时触发 | () => void |
| KeyboardRoot.onVisibleChange | 受控显示，收起和点外部通知 false | (visible: boolean) => void |
| KeyboardRoot.onChange | 值发生变化时触发 | (value: string) => void |
| KeyboardRoot.onCarLangChange | zh 省份 / en 数字字母，受控语言由调用方更新 | (lang: CarKeyboardLang) => void |
| KeyboardRoot.onInput | 原生输入事件 | (key: string) => void |
| KeyboardRoot.onDelete | 对应操作发生时触发 | () => void |
| KeyboardRoot.onClose | 关闭时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Keyboard.title | 字符串或 ReactNode 自定义标题 | ReactNode |
| KeyboardRoot.title | 字符串或 ReactNode 自定义标题 | ReactNode |
| KeyboardRoot.render | 自定义区域内容 | (state: KeyboardRootState) => ReactNode |

## 数据类型

```tsx
export type HapticFeedbackType = 'selection' | 'light' | 'medium' | 'heavy';

export type KeyboardMode = 'default' | 'custom' | 'car';

export type CarKeyboardLang = 'zh' | 'en';

export type KeyboardRootState = NonNullable<
  ReturnType<typeof useKeyboardController>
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
| `--cso-ui-body-l-font-weight` | 共享主题 |
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-18` | 共享主题 |
| `--cso-ui-font-24` | 共享主题 |
| `--cso-ui-length-20` | 共享主题 |
| `--cso-ui-length-26` | 共享主题 |
| `--cso-ui-length-34` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-on-primary` | 共享主题 |
| `--cso-ui-primary` | 共享主题 |
| `--cso-ui-primary-pressed` | 共享主题 |
| `--cso-ui-primary-text` | 共享主题 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |
| `--cso-ui-text-muted` | 共享主题 |

## 源代码

[Keyboard 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardRoot 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardKeyWrap 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardKeyPart 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardFrame 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardHeader 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardTitle 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardClose 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardBody 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardKeys 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [KeyboardSidebar 组件源码](./sources/keyboard/Keyboard.tsx.txt) · [示例源码](./sources/keyboard/demo.tsx.txt) · [文档源码](./sources/keyboard/docs.md.txt)
