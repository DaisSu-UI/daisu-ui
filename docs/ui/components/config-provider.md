# ConfigProvider 全局配置

全局配置用于统一组件的主题、语言、系统字号、颜色变量和默认属性，也可以在局部嵌套覆盖。imageSaveAdapter 可一次注入图片保存宿主能力，ImagePreview 自动继承；嵌套 Provider 的 undefined 继承、null 禁用。详见 ImagePreview 保存适配器示例。

```tsx
import { ConfigProvider, useLocale, useUiEnvironment, createHapticAdapter, useHapticFeedback } from '@daisu-ui/ui';
import { ConfigRoot, ConfigFrame } from '@daisu-ui/ui/primitives';
```

## 动画时长

### 统一配置组件的出入场时长

motion.durations 按组件接受毫秒数，0 可停止该组件的出入场动画。嵌套 Provider 逐项继承，单个组件的 duration 优先。Toast 和 Notify 用 animationDuration 配置动画，duration 仍表示展示时间。可配置项为 transition、popup、overlay、datetimePicker、calendar、actionSheet、dialog、popover、tooltip、keyboard、imagePreview、videoPreview、toast、notify 和 collapse。日期选择器默认 300ms。图像共享转场和拖动回弹继续使用 ImagePreview 的共享转场与手势配置。

```tsx
import { useState } from '@lynx-js/react';

import { Button, DatetimePicker } from '@daisu-ui/ui';

const [open, setOpen] = useState(false);

<ConfigProvider
  motion={{
    durations: { datetimePicker: 300, popover: 200, actionSheet: 240 },
  }}
>
  <Button
    label="打开日期选择器"
    onTap={() => {
      'background only';
      setOpen(true);
    }}
  />
  <DatetimePicker visible={open} onVisibleChange={setOpen} />
</ConfigProvider>
```

## 宿主适配

### 可选触感反馈

hapticAdapter 接收 HapticAdapter；通过 createHapticAdapter((method, args) => host.call(method, args)) 接入现有请求回复桥。桥方法为 device.haptic，参数 { type: selection | light | medium | heavy }，结果 { status: triggered | disabled | throttled | unsupported | failed }。示例 null 显式禁用，不会震动；实际测试见本页独立 Demo。hapticFeedback.enabled 默认 true，minInterval 默认80ms；未注入适配器时安全跳过，undefined 继承、null 禁用，RootPortal 保留配置。祖先 enabled=false 时子作用域和hook不能重新开启；hook可单独关闭，宿主全局开关拥有最终决定权。仅在用户事件中调用 useHapticFeedback 返回的函数，不等待反馈再更新界面，不在渲染、useEffect或MTS中直接调用；MTS须经runOnBackground转发。共用适配器的调用会节流，不补震。Switch、Slider、Picker/PickerView、DatetimePicker/DatetimePickerView开放enableHapticFeedback（默认true）和hapticFeedbackType（默认selection），只在用户使有效值变化时触发；组件关闭仍受全局与宿主控制。其他组件触感开关和默认值见各自触感反馈章节：高优先级选择与刷新组件默认开启，导航/面板/菜单等默认关闭。普通Button等未接入控件不自动震动，业务特殊节点可显式调用hook。triggered只表示平台接收请求，不证明硬件实际震动。H5主线程从 @daisu-ui/ui/web 导入 createBrowserHapticAdapter，通过应用消息桥转发后台线程请求，不能在Web Worker中直接访问window或依赖navigator.vibrate；iOS Safari等不支持环境返回unsupported。

```tsx
function FeedbackButton() {
  const feedback = useHapticFeedback();
  return (
    <Button
      label="触感反馈"
      onTap={() => {
        'background only';
        void feedback('light');
      }}
    />
  );
}

<ConfigProvider
  hapticAdapter={null}
  hapticFeedback={{ enabled: true, minInterval: 80 }}
>
  <FeedbackButton />
</ConfigProvider>
```

## 警示色迁移

### 一级与二级警示

用户确认全局状态色采用 Wot 项目配色：success/confirm #12B886/#59CDAA，alert 对应 Wot warning 橙 #F57F00/#FFA94D，warning/danger 对应 Wot danger 红 #F14646/#FB7C7C（以上均为浅色/深色）；品牌橙保留，文字和背景继续采用已确认华为角色。状态色由 project-colors.tokens.json 集中生成，非 Button 私有基础色，也不是华为原表值。themeVars 支持 brand/alert/onAlert；共享语义浅底混入 12% 基色。实心彩色按钮使用语义基色和 font_on_primary 白字。彩色描边、柔和及文字按钮的字色和边框沿用语义基色。成功和警示按钮的按压色及柔和底来自 Wot 示例。info 映射强调色并跟随品牌，danger 兼容 warning。以上派生规则是项目适配，不是官网原表值；显式 themeVars 优先，嵌套 Provider 与 RootPortal 一致继承。

```tsx
<Button tone="warning" label="一级警示" />
<Button tone="alert" label="二级警示" />
```

## 主题模式

### 明暗切换

通过 `theme` 在 `light` 与 `dark` 之间切换，内部组件跟随当前主题。

```tsx
const [dark, setDark] = useState(false);

<ConfigProvider theme={dark ? 'dark' : 'light'}>
  <Button
    label="切换主题"
    onTap={() => {
      'background only';
      setDark(!dark);
    }}
  />
</ConfigProvider>
```

## 组件样式

### 颜色与组件默认值

通过 `themeVars` 覆盖主题变量，通过 `button` 设置按钮默认属性；`locale` 支持 zh-CN、en-US、zh-TW 或自定义语言包，嵌套配置与 Portal 继承当前语言。

```tsx
<ConfigProvider
  themeVars={{ primary: '#7c3aed', buttonRadius: 8 }}
  button={{
    round: true,
    size: 'large',
    effect: 'glass',
    glass: { blurRadius: 12, style: 'regular', borderWidth: 0.5 },
  }}
>
  <Button label="主题按钮" />
</ConfigProvider>
```

### 局部排版与浮层

组件主题参数均为可选，未设置时使用当前统一主题。行高、控件高度等保留的实现值不作为官网参数。通过 themeVars 下发的 --cso-ui-* 参数会由 RootPortal 继承；只写祖先选择器不会带入根弹层。字号、行高传设计基准 px 时由 Provider 跟随系统字号；也可引用 --cso-ui-font-N / --cso-ui-length-N，避免重复缩放。公开参数：

| 参数 | 默认值 | 作用 |
| --- | --- | --- |
| --cso-ui-button-font-weight | Body_L（500） | 按钮文字字重 |
| --cso-ui-navbar-title-font-size / line-height / font-weight | Title_S（20px / 700），行高 normal | 导航标题；每个后缀均需完整前缀 |
| --cso-ui-popup-title-font-size / line-height / font-weight | 20px / normal / 700 | Popup 标题；字重同时作用于 Dialog 标题 |
| --cso-ui-popup-center-radius | 32px | 居中圆角 Popup |
| --cso-ui-dialog-width / max-width / radius | calc(100vw - 32px) / 400px / 32px | Dialog 宽度、上限与圆角 |
| --cso-ui-dialog-message-font-size / line-height / color / align | 16px / 24px / font-secondary / center | Dialog 消息排版 |
| --cso-ui-popover-radius / font-size / line-height | 20px / 16px / 22px | Popover 菜单 |
| --cso-ui-textfield-font-size / line-height | 14px / 20px（Body_M 400） | 原生输入、文本镜像与 Search 占位 |
| --cso-ui-choice-font-size / line-height | 14px / 20px（Body_M 400） | 单选与多选文字 |
| --cso-ui-form-font-size / line-height | 14px / 20px（Body_M 400） | FormItem 值和占位 |

表中斜杠后的名称沿用同一完整前缀，例如 --cso-ui-dialog-radius。自定义正文颜色不能替代禁用、错误和业务状态语义。

```tsx
<ConfigProvider
  themeVars={{
    '--cso-ui-button-font-weight': '500',
    '--cso-ui-navbar-title-font-size': '20px',
    '--cso-ui-navbar-title-line-height': '28px',
    '--cso-ui-popup-title-font-weight': '500',
    '--cso-ui-dialog-radius': '32px',
    '--cso-ui-popover-radius': '20px',
    '--cso-ui-textfield-font-size': '16px',
    '--cso-ui-textfield-line-height': '24px',
  }}
>
  <Button label="局部主题按钮" />
</ConfigProvider>
```

## 国际化

### 语言配置

locale 支持 zh-CN、en-US、zh-TW 或语言包对象，默认简体中文。useLocale() 返回当前语言与类型安全的 t(key, params)；Provider 动态切换会更新默认文案，显式传入的业务内容优先。

```tsx
import { Search, Loadmore } from '@daisu-ui/ui';

<ConfigProvider locale="en-US">
  <Search />
  <Loadmore state="finished" />
</ConfigProvider>
```

## 设备适配

### 系统字号与窗口变化

省略 environment 时从宿主 initData、GlobalProps 与 daisu.environment.changed 事件读取。fontScale 未设置时自动继承，设为 1 固定设计字号。字体、行高和主要文本控件高度同步调整；Portal 保留来源配置。宿主仍需更新原生 viewport；Flutter 模板自动同步真实容器尺寸和 TextScaler 非线性字号。详见 Flutter 完整接入。

```tsx
<ConfigProvider
  environment={{ viewportWidth: 800, viewportHeight: 600, fontScale: 1.5 }}
>
  <Button label="跟随系统字号" />
  <ConfigProvider fontScale={1}>
    <Button label="局部固定字号" />
  </ConfigProvider>
</ConfigProvider>
```

## Attributes 属性

### ConfigProvider

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| environment | 宿主窗口与系统字体环境 | `UiEnvironmentInput` | — |
| fontScale | 局部字体缩放覆盖值，1 固定设计字号 | `number` | — |
| locale | locale 配置 | `UiLocaleInput` | — |
| theme | 外观主题 | `ConfigProviderTheme` | — |
| themeVars | 主题变量覆盖值 | `ConfigProviderThemeVars` | — |
| button | 按钮默认属性 | `ConfigButtonDefaults` | — |
| tag | 标签默认属性 | `ConfigTagDefaults` | — |
| motion | motion 配置 | `Partial<MotionConfig>` | — |
| keyboardAvoidance | 委托滚动容器处理键盘避让，阻止输入框平移整个 LynxView；null 恢复原生避让。 | `InputKeyboardAvoidance \| null` | — |
| imageSaveAdapter | 图片保存宿主适配器；undefined 继承，null 禁用 | `ImageSaveAdapter \| null` | — |
| imageEditorAdapter | App image preparation/export; undefined inherits, null disables. | `ImageEditorAdapter \| null` | — |
| hapticAdapter | 可选触感适配器；undefined 继承，null 禁用。不自动为按钮添加震动。 | `HapticAdapter \| null` | — |
| hapticFeedback | 本作用域触感开关与最小间隔；未配置时继承，不影响宿主全局开关。 | `HapticFeedbackOptions` | — |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | — |
| style | 根节点样式 | `CSSProperties` | — |

### useLocale

```ts
useLocale(): { locale: import("./locale.js").UiLocale; t: UiTranslate; }
```

### useUiEnvironment

```ts
useUiEnvironment(override?: UiEnvironmentInput, enabled?: boolean): import("./environmentModel.js").UiEnvironment
```

### createHapticAdapter

```ts
createHapticAdapter(call: HapticHostCall): HapticAdapter
```

### useHapticFeedback

```ts
useHapticFeedback(options?: HapticFeedbackOptions): (type?: HapticFeedbackType) => Promise<Readonly<{ status: import("./haptics.js").HapticFeedbackStatus; }>>
```

### ConfigRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| environment | 宿主窗口与系统字体环境 | `UiEnvironmentInput` | — |
| fontScale | 局部字体缩放覆盖值，1 固定设计字号 | `number` | — |
| locale | locale 配置 | `UiLocaleInput` | — |
| theme | 外观主题 | `ConfigProviderTheme` | — |
| themeVars | 主题变量覆盖值 | `ConfigProviderThemeVars` | — |
| button | 按钮默认属性 | `ConfigButtonDefaults` | — |
| tag | 标签默认属性 | `ConfigTagDefaults` | — |
| motion | motion 配置 | `Partial<MotionConfig>` | — |
| keyboardAvoidance | 委托滚动容器处理键盘避让，阻止输入框平移整个 LynxView；null 恢复原生避让。 | `InputKeyboardAvoidance \| null` | — |
| imageSaveAdapter | 图片保存宿主适配器；undefined 继承，null 禁用 | `ImageSaveAdapter \| null` | — |
| imageEditorAdapter | App image preparation/export; undefined inherits, null disables. | `ImageEditorAdapter \| null` | — |
| hapticAdapter | 可选触感适配器；undefined 继承，null 禁用。不自动为按钮添加震动。 | `HapticAdapter \| null` | — |
| hapticFeedback | 本作用域触感开关与最小间隔；未配置时继承，不影响宿主全局开关。 | `HapticFeedbackOptions` | — |
| children | 自定义内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| style | 根节点样式 | `CSSProperties` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| ConfigFrame | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| ConfigProvider.children | 自定义内容 | ReactNode |
| ConfigRoot.children | 自定义内容 | ReactNode |
| ConfigRoot.render | 自定义区域内容 | (state: ConfigRootState) => ReactNode |

## 数据类型

```tsx
export type UiEnvironmentInput = Partial<UiEnvironment>;

export type UiLocaleInput = UiLocaleName | UiLocaleOverride;

export type ConfigProviderTheme = 'light' | 'dark';

export type ConfigProviderThemeVars = Partial<
  Record<
    | 'brand'
    | 'primary'
    | 'onPrimary'
    | 'success'
    | 'onSuccess'
    | 'warning'
    | 'onWarning'
    | 'alert'
    | 'onAlert'
    | 'danger'
    | 'onDanger'
    | 'info'
    | 'onInfo'
    | 'canvas'
    | 'canvasAmbient'
    | 'surface'
    | 'surfaceRaised'
    | 'surfaceMuted'
    | 'surfaceVeil'
    | 'surfaceFilm'
    | 'text'
    | 'textRegular'
    | 'textMuted'
    | 'textPlaceholder'
    | 'textFaint'
    | 'line'
    | 'lineStrong'
    | 'rule'
    | 'primaryPressed'
    | 'primarySoft'
    | 'primarySoftPressed'
    | 'backdropSubtle'
    | 'backdrop'
    | 'backdropHeavy'
    | 'buttonPrimaryBg'
    | 'buttonPrimaryColor'
    | 'buttonHeight'
    | 'buttonRadius'
    | 'buttonFontSize'
    | 'cellTitleColor',
    string | number
  >
> & { [key: `--cso-ui-${string}`]: string | number | undefined };

export type ConfigButtonDefaults = Pick<
  ButtonProps,
  'size' | 'tone' | 'round' | 'variant' | 'effect' | 'glass'
>;

export type ConfigTagDefaults = Pick<TagProps, 'size' | 'variant' | 'round'>;

export type MotionConfig = {
  enabled: boolean;
  reducedMotion: boolean;
  durations?: MotionDurations;
};

export type InputKeyboardAvoidance = {
  onFocus?: (input: NodesRef) => void;
  onBlur?: (input: NodesRef) => void;
  onInput?: (input: NodesRef) => void;
  onKeyboardHeightChange?: (event: { height: number }) => void;
};

export type ImageSaveAdapter = {
  /** 仅在用户点击保存后从后台线程调用；saved 必须代表已完成写入。 */
  save: (
    request: ImageSaveRequest,
  ) => ImageSaveResult | Promise<ImageSaveResult>;
};

export type ImageEditorAdapter = {
  prepare: (request: { uri: string }) => Promise<ImageEditorSource>;
  export: (request: ImageEditorExportRequest) => Promise<ImageEditorResult>;
  /** Release only adapter-owned temporary files. Confirmed results belong to the caller. */
  release?: (uri: string) => void | Promise<void>;
  /** Optional system picker; null means the user cancelled. */
  chooseImage?: () => Promise<string | null>;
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
| `--cso-ui-font-14` | 共享主题 |
| `--cso-ui-font-family` | 共享主题 |
| `--cso-ui-text-regular` | 共享主题 |

## 源代码

[ConfigProvider 组件源码](./sources/config-provider/ConfigProvider.tsx.txt) · [useLocale 组件源码](./sources/config-provider/useLocale.ts.txt) · [useUiEnvironment 组件源码](./sources/config-provider/useUiEnvironment.ts.txt) · [createHapticAdapter 组件源码](./sources/config-provider/haptics.ts.txt) · [useHapticFeedback 组件源码](./sources/config-provider/useHapticFeedback.ts.txt) · [ConfigRoot 组件源码](./sources/config-provider/Config.tsx.txt) · [ConfigFrame 组件源码](./sources/config-provider/Config.tsx.txt) · [示例源码](./sources/config-provider/demo.tsx.txt) · [文档源码](./sources/config-provider/docs.md.txt)
