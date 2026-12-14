# Navbar 导航栏

导航栏用于展示页面标题、返回入口和右侧操作，支持固定布局、自定义内容与胶囊导航。业务外观没有右侧内容及文字操作时释放标题右侧预留空间，仍保留16px内容边距；标题字号不因长标题自动缩小。两种外观的内容区基准高56px、标题 Title_S（20/Bold）；内容区与占位跟随系统字号，状态栏安全区单独相加且不缩放。返回箭头默认消费 `--cso-ui-navbar-back-icon-color`（映射 `--cso-ui-icon-secondary`），可通过 ConfigProvider.themeVars 覆盖。胶囊内部的竖向分隔线默认消费 `--cso-ui-comp-divider`，跟随当前主题。可用 `backButtonGlass` 调整内置返回按钮材质。用 `rightButtonEffect="glass"` 和 `rightButtonGlass` 单独配置内置右侧文字操作。自定义右侧内容可直接使用带玻璃效果的 `Button`。

```tsx
import { Navbar, NavbarCapsule } from '@daisu-ui/ui';
import { NavbarRoot, NavbarCapsuleRoot, NavbarPlaceholder, NavbarFrame, NavbarContent, NavbarTitle, NavbarTitleText, NavbarCapsuleSlot, NavbarAction, NavbarBackCircle, NavbarRightButton, NavbarRightButtonLabel, NavbarCapsuleFrame, NavbarCapsuleButton, NavbarCapsuleDivider } from '@daisu-ui/ui/primitives';
```

## 组件类型

### 标准导航栏

设置 `variant="standard"` 使用标准样式，通过 `title` 设置标题，`leftArrow` 显示返回箭头。

```tsx
<Navbar
  variant="standard"
  title="页面标题"
  leftArrow
  onBack={() => {
    'background only';
    console.log('返回');
  }}
/>
```

## 内容形态

### 右侧操作

通过 `rightText` 设置右侧文字，通过 `onRightTap` 响应点击。

```tsx
<Navbar
  variant="standard"
  title="编辑资料"
  rightText="保存"
  onRightTap={() => {
    'background only';
    console.log('保存');
  }}
/>
```

## 布局能力

### 固定导航栏

设置 `fixed` 固定在顶部，配合 `placeholder` 为页面内容保留高度。

```tsx
<Navbar variant="standard" title="详情" fixed placeholder bordered />
```

## 内容形态

### Liquid Glass 返回按钮

内置返回箭头默认使用 backButtonEffect="glass"，设置 backButtonEffect="default" 可关闭效果。业务导航保留44px返回按钮，标准导航的返回箭头使用40px玻璃按钮；未启用 leftArrow 的标准导航不额外显示返回箭头。iOS 26+ 且宿主支持时呈现原生 Liquid Glass；Android 使用背景模糊，H5 保留半透明圆形按钮。left 或 capsule 自定义内容优先，leftArrow=false 时不显示；H5预览不代表原生材质验收。

```tsx
<Navbar
  title="医疗机构备案"
  backButtonEffect="glass"
  onBack={() => {
    'background only';
    console.log('返回');
  }}
/>
```

## Attributes 属性

### Navbar

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 字符串标题单行省略，节点对应 title 插槽 | `ReactNode` | `''` |
| variant | business为左对齐标题和圆形返回；standard为居中标题；内容区基准均为56px | `'business' \| 'standard'` | `'business'` |
| rightLabel | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | `string` | — |
| rightDisabled | 两侧降低透明度并禁止事件 | `boolean` | `false` |
| rightContent | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | `ReactNode` | — |
| statusBarHeight | Flutter / H5 宿主注入，非负 px；不开启安全区时不使用 | `number` | `0` |
| leftText | 两侧文案 | `string` | `''` |
| rightText | 两侧文案 | `string` | — |
| leftArrow | 业务圆形返回或standard的24px箭头 | `boolean` | — |
| backButtonEffect | 内置返回按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | `'glass'` |
| backButtonGlass | 内置返回按钮的玻璃材质配置 | `ButtonGlassOptions` | — |
| rightButtonEffect | 内置右侧文字操作的材质，可设为 glass | `ButtonEffect` | — |
| rightButtonGlass | 内置右侧文字操作的玻璃材质配置 | `ButtonGlassOptions` | — |
| bordered | 底部半像素边框，默认跟随当前在线 Demo 源码 | `boolean` | `false` |
| fixed | 顶部固定，固定时生成对应变体及安全区的等高占位 | `boolean` | `false` |
| placeholder | 顶部固定，固定时生成对应变体及安全区的等高占位 | `boolean` | `false` |
| zIndex | 层级 | `number` | `10` |
| safeAreaInsetTop | 启用宿主传入的顶部安全区，保留原statusBarHeight行为 | `boolean` | — |
| leftDisabled | 两侧降低透明度并禁止事件 | `boolean` | `false` |
| left | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| right | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| capsule | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| className | 自定义类，可覆盖背景等样式 | `string` | `''` |

### NavbarCapsule

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | `false` |
| className | 自定义类，可覆盖背景等样式 | `string` | `''` |

### NavbarRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| title | 字符串标题单行省略，节点对应 title 插槽 | `ReactNode` | `''` |
| variant | business为左对齐标题和圆形返回；standard为居中标题；内容区基准均为56px | `'business' \| 'standard'` | `'business'` |
| rightLabel | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | `string` | — |
| rightDisabled | 两侧降低透明度并禁止事件 | `boolean` | `false` |
| rightContent | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | `ReactNode` | — |
| statusBarHeight | Flutter / H5 宿主注入，非负 px；不开启安全区时不使用 | `number` | `0` |
| leftText | 两侧文案 | `string` | `''` |
| rightText | 两侧文案 | `string` | — |
| leftArrow | 业务圆形返回或standard的24px箭头 | `boolean` | — |
| backButtonEffect | 内置返回按钮材质，默认 glass；default 关闭效果 | `ButtonEffect` | `'glass'` |
| backButtonGlass | 内置返回按钮的玻璃材质配置 | `ButtonGlassOptions` | — |
| rightButtonEffect | 内置右侧文字操作的材质，可设为 glass | `ButtonEffect` | — |
| rightButtonGlass | 内置右侧文字操作的玻璃材质配置 | `ButtonGlassOptions` | — |
| bordered | 底部半像素边框，默认跟随当前在线 Demo 源码 | `boolean` | `false` |
| fixed | 顶部固定，固定时生成对应变体及安全区的等高占位 | `boolean` | `false` |
| placeholder | 顶部固定，固定时生成对应变体及安全区的等高占位 | `boolean` | `false` |
| zIndex | 层级 | `number` | `10` |
| safeAreaInsetTop | 启用宿主传入的顶部安全区，保留原statusBarHeight行为 | `boolean` | — |
| leftDisabled | 两侧降低透明度并禁止事件 | `boolean` | `false` |
| left | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| right | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| capsule | 自定义内容；capsule 优先于 left | `ReactNode` | — |
| className | 自定义类，可覆盖背景等样式 | `string` | `''` |

### NavbarCapsuleRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| disabled | 是否禁用 | `boolean` | `false` |
| className | 自定义类，可覆盖背景等样式 | `string` | `''` |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| NavbarPlaceholder | ViewPartProps |
| NavbarFrame | ViewPartProps |
| NavbarContent | ViewPartProps |
| NavbarTitle | ViewPartProps |
| NavbarTitleText | TextPartProps |
| NavbarCapsuleSlot | ViewPartProps |
| NavbarAction | ViewPartProps |
| NavbarBackCircle | ViewPartProps |
| NavbarRightButton | ViewPartProps |
| NavbarRightButtonLabel | TextPartProps |
| NavbarCapsuleFrame | ViewPartProps |
| NavbarCapsuleButton | ViewPartProps |
| NavbarCapsuleDivider | ViewPartProps |

## Events 事件

| 事件 | 说明 | 类型 |
| --- | --- | --- |
| Navbar.onBack | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| Navbar.onRight | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| Navbar.onLeftTap | 对应 click-left / click-right，不内置跳转 | () => void |
| Navbar.onRightTap | 对应 click-left / click-right，不内置跳转 | () => void |
| NavbarCapsule.onBack | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| NavbarCapsule.onBackHome | 对应操作发生时触发 | () => void |
| NavbarRoot.onBack | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| NavbarRoot.onRight | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| NavbarRoot.onLeftTap | 对应 click-left / click-right，不内置跳转 | () => void |
| NavbarRoot.onRightTap | 对应 click-left / click-right，不内置跳转 | () => void |
| NavbarCapsuleRoot.onBack | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | () => void |
| NavbarCapsuleRoot.onBackHome | 对应操作发生时触发 | () => void |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| Navbar.title | 字符串标题单行省略，节点对应 title 插槽 | ReactNode |
| Navbar.rightContent | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | ReactNode |
| Navbar.left | 自定义内容；capsule 优先于 left | ReactNode |
| Navbar.right | 自定义内容；capsule 优先于 left | ReactNode |
| Navbar.capsule | 自定义内容；capsule 优先于 left | ReactNode |
| NavbarRoot.title | 字符串标题单行省略，节点对应 title 插槽 | ReactNode |
| NavbarRoot.rightContent | 保持兼容；新参数onLeftTap/onRightTap、rightText/right优先 | ReactNode |
| NavbarRoot.left | 自定义内容；capsule 优先于 left | ReactNode |
| NavbarRoot.right | 自定义内容；capsule 优先于 left | ReactNode |
| NavbarRoot.capsule | 自定义内容；capsule 优先于 left | ReactNode |
| NavbarRoot.render | 自定义区域内容 | (state: NavbarRootState) => ReactNode |
| NavbarCapsuleRoot.render | 自定义区域内容 | (state: NavbarCapsuleRootState) => ReactNode |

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

export type NavbarRootState = NonNullable<
  ReturnType<typeof useNavbarController>
>;

export type NavbarCapsuleRootState = NonNullable<
  ReturnType<typeof useNavbarCapsuleController>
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
| `--cso-ui-comp-divider` | 共享主题 |
| `--cso-ui-corner-radius-level10` | 共享主题 |
| `--cso-ui-font-16` | 共享主题 |
| `--cso-ui-font-18` | 共享主题 |
| `--cso-ui-length-24` | 共享主题 |
| `--cso-ui-line` | 共享主题 |
| `--cso-ui-navbar-title-font-size` | 当前组件 |
| `--cso-ui-navbar-title-font-weight` | 当前组件 |
| `--cso-ui-navbar-title-line-height` | 当前组件 |
| `--cso-ui-surface` | 共享主题 |
| `--cso-ui-surface-muted` | 共享主题 |
| `--cso-ui-text` | 共享主题 |

## 源代码

[Navbar 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsule 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarRoot 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsuleRoot 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarPlaceholder 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarFrame 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarContent 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarTitle 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarTitleText 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsuleSlot 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarAction 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarBackCircle 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarRightButton 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarRightButtonLabel 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsuleFrame 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsuleButton 组件源码](./sources/navbar/Navbar.tsx.txt) · [NavbarCapsuleDivider 组件源码](./sources/navbar/Navbar.tsx.txt) · [示例源码](./sources/navbar/demo.tsx.txt) · [文档源码](./sources/navbar/docs.md.txt)
