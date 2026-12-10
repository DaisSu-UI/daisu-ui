# Button 按钮

按钮用于触发操作，例如提交表单、确认选择或打开页面。支持语义颜色、多种外观、加载状态和图标内容。

```tsx
import { Button } from '@daisu-ui/ui';
```

## 组件类型

### 类型

通过 `tone` 设置按钮的语义颜色，默认为 `primary`。

```tsx
<Button label="主要按钮" />
<Button label="成功按钮" tone="success" />
<Button label="信息按钮" tone="info" />
<Button label="一级警示" tone="warning" />
<Button label="二级警示" tone="alert" />
<Button label="危险按钮" tone="danger" />
<Button label="中性按钮" tone="neutral" />
```

## 组件状态

### 禁用

设置 `disabled` 后，按钮会降低透明度并停止响应点击。

```tsx
<Button label="默认按钮" disabled />
```

### 加载

设置 `loading` 显示加载指示器。加载期间不会触发 `onTap`，适合防止操作重复提交。

```tsx
<Button label="加载中" loading />
<Button label="加载中" tone="success" variant="plain" loading />
```

## 组件变体

使用 `variant` 设置外观，各种变体均可与 `tone`、`disabled` 和 `loading` 组合。

### 实心

默认的 `solid` 变体，用于页面主要操作。

```tsx
<Button label="主要按钮" variant="solid" />
```

### 镂空

`plain` 使用透明背景和实线边框。

```tsx
<Button label="主要按钮" variant="plain" />
```

### 虚线

`dashed` 使用透明背景和虚线边框。

```tsx
<Button label="添加项目" variant="dashed" />
```

### 柔和

`soft` 使用浅色背景，降低按钮的视觉强调程度。

```tsx
<Button label="主要按钮" variant="soft" />
```

### 柔和描边

`subtle` 在浅色背景上增加同色边框。

```tsx
<Button label="主要按钮" variant="subtle" />
```

### 文字

`text` 使用透明背景，不显示边框。

```tsx
<Button label="查看详情" variant="text" />
```

## 组件样式

### 尺寸

`size` 支持 `mini`、`small`、`medium` 和 `large`，默认值为 `medium`。默认高度依次为 28、32、40 和 44px。

```tsx
<Button label="迷你按钮" size="mini" />
<Button label="小号按钮" size="small" />
<Button label="普通按钮" size="medium" />
<Button label="大号按钮" size="large" />
```

### 细边框与圆角

设置 `hairline` 将描边宽度设为 0.5px；设置 `round` 使用胶囊形圆角。

```tsx
<Button label="细边框" variant="plain" hairline />
<Button label="圆角按钮" variant="plain" round />
<Button label="圆角细边框" variant="plain" hairline round />
```

## 特殊样式

### Liquid Glass

设置 `effect="glass"` 使用液态玻璃材质，可与尺寸、圆角、禁用和加载状态组合。普通 Button 默认使用 `effect="default"`，保留各类按钮的原有样式。

```tsx
<Button label="玻璃按钮" effect="glass" tone="info" round />
<Button label="禁用" effect="glass" tone="info" round disabled />
<Button label="加载中" effect="glass" tone="info" round loading />
```

基于 Lynx `blur-view`：iOS 26+ 且宿主支持时呈现原生 Liquid Glass；Android 使用背景模糊，H5 保留半透明背景、边框及按钮内容。H5 外观不代表原生材质验收。玻璃材质替换变体的底色，文字跟随语义颜色；点击、禁用和加载语义保持不变。

### 玻璃材质参数与作用域

Popup、Dialog、Curtain、ActionSheet（包括 Calendar、SelectPicker、Cascader 的标题关闭按钮）默认使用玻璃态，通过 `closeButtonEffect` 开关和 `closeButtonGlass` 调整。ImagePreview、VideoPreview 的关闭按钮默认使用玻璃态，通过 `buttonEffect` 和 `buttonGlass` 控制。媒体关闭按钮默认白色图标、深色半透明底，`closeIconColor` 可单独指定图标颜色。Picker、DatetimePicker、SelectPicker、Calendar、Cascader 的确认/取消操作保持普通样式，自定义插槽由调用者负责。

配置优先级为组件显式值、`ConfigProvider.button` 作用域、组件自身默认值；材质参数按字段合并。仅设置 `ConfigProvider.button.glass` 会调整已启用玻璃态的控件，不会把普通按钮切为玻璃态。显式设置全局 `button.effect="glass"` 才会统一启用。

```tsx
<ConfigProvider button={{ glass: { blurRadius: 16, style: 'regular', interactive: false, backgroundColor: 'rgba(232,236,239,.35)', borderColor: 'rgba(142,142,147,.24)', borderWidth: 0.5 } }}>
  <Button label="原有普通样式" />
  <Popup closable closeButtonGlass={{ blurRadius: 10, style: 'clear' }} />
  <ImagePreview buttonEffect="default" images={[]} />
</ConfigProvider>
```

`blurRadius` 为逻辑像素，默认 16；`style` 为 regular（默认）或 clear；`interactive` 默认 false，统一关闭 Navbar、Button、地图按钮和弹窗/媒体关闭按钮的原生玻璃触摸高亮，保留玻璃材质和点击功能；通过 ConfigProvider.button.glass 或控件的 glass 配置可显式开启，但禁用/加载按钮始终关闭玻璃交互；`backgroundColor`、`borderColor`、`borderWidth` 省略时使用主题 CSS。数字必须有限且非负，非法模糊强度回退 16，非法边框宽度回退主题。背景透明度包含在颜色字符串中。圆角由 Button.round 与主题 buttonRadius 控制，不在材质层重复配置。主题默认背景仍支持 `--cso-ui-glass-background`。

Android 可用 `glass.autoUpdate` 控制背景自动采样。省略时沿用原生默认；固定、不透明背景上的导航控件可设为 `false`，减少持续捕获与重绘。`false` 停止采样，保留已有缓存；初始即关闭时不保证生成背景模糊，半透明底色和边框仍显示。地图、图片或滚动内容上需要实时模糊的控件保留默认或显式设为 `true`。该参数也可通过 `ConfigProvider.button.glass` 统一配置，实例值优先；它不控制按钮按压动画或 iOS 玻璃交互。

无样式的 `ButtonRoot` 和 Parts 不自动添加材质。列表选项、日期格子、滚轮和输入组件专用控件保持原实现。不支持原生玻璃的后端继续遵循已有背景模糊/半透明降级。

### 自定义类名

使用 `className` 添加业务需要的样式。

```tsx
<Button label="主要按钮" className="custom-button" />
```

```css
.custom-button {
  width: 160px;
  margin-top: 16px;
}
```

## 内容形态

### 文本按钮

通过 `label` 设置文本内容。

```tsx
<Button label="确认" />
<Button label="取消" tone="info" />
```

### 纯图标按钮

`icon` 接收 React 节点。仅传入图标时，按钮宽度与当前尺寸的高度相同。建议为纯图标按钮设置 `accessibilityLabel`，让读屏工具能够说明操作用途。

```tsx
import { Button, Icon } from '@daisu-ui/ui';

<Button
  icon={<Icon name="delete" color="#ffffff" />}
  accessibilityLabel="删除"
  round
/>
```

### 图文按钮

同时设置 `icon` 和 `label`，图标会显示在文字前面。加载时，加载指示器会替代图标。

```tsx
<Button
  label="下载"
  icon={<Icon name="download" color="#ffffff" />}
/>
```

## 布局能力

### 块级按钮

设置 `block` 占满父容器宽度，适合表单底部的提交操作。

```tsx
<Button label="提交" block size="large" />
<Button label="确认提交" block size="large" round />
```

## Attributes 属性

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| label | 按钮文本 | `string` | — |
| tone | 语义颜色 | `primary` / `success` / `info` / `warning` / `alert` / `danger` / `neutral` | `primary` |
| variant | 按钮外观 | `solid` / `plain` / `dashed` / `soft` / `subtle` / `text` | `solid` |
| effect | 按钮材质效果，显式值优先于全局配置 | `default` / `glass` | `default` |
| glass | 玻璃材质参数，按字段覆盖 ConfigProvider.button.glass | `ButtonGlassOptions` | 继承作用域 |
| size | 按钮尺寸 | `mini` / `small` / `medium` / `large` | `medium` |
| round | 胶囊形圆角 | `boolean` | `false` |
| disabled | 禁用状态 | `boolean` | `false` |
| loading | 加载状态，同时阻止点击 | `boolean` | `false` |
| hairline | 将描边宽度设为 0.5px | `boolean` | `false` |
| block | 占满父容器宽度 | `boolean` | `false` |
| icon | 前置图标内容 | `ReactNode` | — |
| className | 根节点自定义类名 | `string` | `''` |
| accessibilityLabel | 读屏描述 | `string` | 跟随 `label` |

`tone`、`variant`、`size` 和 `round` 可通过 [ConfigProvider 全局配置](config-provider.md) 设置默认值，按钮自身传入的属性优先。

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| onTap | 点击按钮时触发；禁用或加载期间不触发 | `() => void` |

```tsx
<Button label="确认" onTap={() => {
  'background only';
  console.log('确认操作');
}} />
```

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| icon | 文字前的自定义图标；加载期间由加载指示器替代 | `ReactNode` |

文本内容通过 `label` 设置。

## 主题定制

### 全局配置

在 `ConfigProvider` 中统一设置按钮默认样式与主题变量。

```tsx
import { Button, ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider
  button={{ round: true, size: 'large' }}
  themeVars={{
    buttonPrimaryBg: '#f86100',
    buttonPrimaryColor: '#ffffff',
    buttonRadius: 8,
  }}
>
  <Button label="确认提交" />
</ConfigProvider>
```

### CSS 变量

| 变量 | 默认值 | 说明 |
| --- | --- | --- |
| --cso-ui-button-primary-bg | Daisu 品牌色 | 主要实心按钮背景 |
| --cso-ui-button-primary-color | 跟随 `--cso-ui-on-primary` / `font_on_primary`（白色） | 主要按钮文字与加载指示器颜色 |
| --cso-ui-button-primary-pressed-bg | 品牌按压色 | 主要实心按钮按压背景 |
| --cso-ui-button-height | `40px` | 默认尺寸的高度 |
| --cso-ui-button-font-size | `16px` | 默认尺寸的字号 |
| --cso-ui-button-font-weight | `500`（Body_L） | 按钮文字字重，可通过 ConfigProvider.themeVars 局部设置；根弹层继承 |
| --cso-ui-button-radius | `20px` | 默认圆角 |
| --cso-ui-button-pressed-opacity | `1` | 实心按钮按压透明度（已通过按压色反馈） |
| --cso-ui-glass-background | 浅色 `rgba(232,236,239,.35)` / 深色 `rgba(58,58,60,.35)` | 玻璃表面的半透明背景，供 Button、Popup 关闭和 Navbar 返回按钮共用 |

语义颜色跟随 `ConfigProvider` 的明暗主题；`mini`、`small`、`large` 使用各自的可见高度与内边距。mini/small的可见高度仍为28/32px，实际点击占位至少40×40px；相邻热区不重叠。`success/warning/alert/danger` 的实心按钮背景也使用对应的 `--cso-ui-button-<tone>-bg` / `--cso-ui-button-<tone>-pressed-bg` 派生角色。中性`info/neutral`外观保留深字浅底。

描边、虚线、柔和、柔和描边和文字按钮使用语义基色。实心按钮使用语义基色填充和反色文字。成功、一级警示、二级警示及危险按钮的按压色和柔和底取自 Wot。 [Wot 按钮示例](https://wot-ui.cn/demo/?timestamp=1796864879089#/subPages/button/Index)

## 源代码

[组件源码](./sources/Button.tsx.txt) · [示例源码](./sources/button-demo.tsx.txt) · [文档源码](./sources/button.md.txt)

`primary`保留本项目品牌橙；全局状态色按用户确认采用 Wot 配色（浅色/深色）：success/confirm 为青绿 #12B886/#59CDAA，alert 对应 Wot warning 橙 #F57F00/#FFA94D，warning/danger 对应 Wot danger 红 #F14646/#FB7C7C。它们由全局语义 Token 提供，其他状态消费者同样使用；不是 Button 私有基础色，也不是华为原表值。Wot 中性按钮示例不用于替换全局文字和背景角色，info/neutral 的中性外观保持深字浅底。

实心彩色按钮使用 `font_on_primary` 白字。显式主题覆盖优先。按钮最大宽 448px，组间距 12px。 [华为按钮规范](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/button-0000001929683228)

来源、全局配色选择及派生规则分别记录于 `docs/design/official-foundations.tokens.json`、`project-colors.tokens.json` 与 `project-visual-guidelines.md`。
