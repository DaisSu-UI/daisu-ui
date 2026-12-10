# Root Portal 根节点传送门

根节点传送门将弹层内容挂载到页面根部，帮助浮层脱离局部裁剪和变换容器。

```tsx
import { RootPortal, RootPortalHost } from '@daisu-ui/ui';
import { RootPortalHostRoot, RootPortalRoot, PortalTargetPart, PortalScope } from '@daisu-ui/ui/primitives';
```

## 基础用法

### 配置挂载宿主

在页面根部放置 `RootPortalHost`，使用 `RootPortal` 将浮层挂载到该宿主。

```tsx
<RootPortalHost>
  <text>页面内容</text>
  <RootPortal>
    <view style={{ position: 'fixed', top: '80px', right: '16px' }}>
      <text>根节点浮层</text>
    </view>
  </RootPortal>
</RootPortalHost>
```

## 组合用法

### 与主题配合

将 `RootPortalHost` 放在 `ConfigProvider` 内，使根节点浮层获得相同主题配置。

```tsx
import { ConfigProvider, Button } from '@daisu-ui/ui';

<ConfigProvider theme="dark">
  <RootPortalHost>
    <Button label="页面操作" />
  </RootPortalHost>
</ConfigProvider>
```

## Attributes 属性

### RootPortal

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

### RootPortalHost

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

### RootPortalHostRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

### RootPortalRoot

| 参数 | 说明 | 类型 / 可选值 | 默认值 |
| --- | --- | --- | --- |
| children | 自定义内容 | `ReactNode` | — |

## Parts 结构

从 `@daisu-ui/ui/primitives` 导入。结构 Part 显式接收 className、style、state、ref 及对应 Lynx 元素属性；默认样式仅由主题组合提供。通用参数见 [Primitives 与 Parts](primitives.md)。

| 名称 | 参数契约 |
| --- | --- |
| PortalTargetPart | ViewPartProps |
| PortalScope | ViewPartProps |

## 内容插槽

| 名称 | 说明 | 类型 |
| --- | --- | --- |
| RootPortal.children | 自定义内容 | ReactNode |
| RootPortalHost.children | 自定义内容 | ReactNode |
| RootPortalHostRoot.children | 自定义内容 | ReactNode |
| RootPortalHostRoot.render | 自定义区域内容 | (state: { children?: ReactNode; attach: (node: NodesRef \| null) => void }) => ReactNode |
| RootPortalRoot.children | 自定义内容 | ReactNode |
| RootPortalRoot.render | 自定义区域内容 | (state: { config: ConfigProviderValue \| undefined; children?: ReactNode }) => ReactNode |

## 数据类型

```tsx
export type ConfigProviderValue = {
  environment: UiEnvironment;
  locale: UiLocale;
  theme: ConfigProviderTheme;
  themeVars: Record<string, string>;
  button: ConfigButtonDefaults;
  tag: ConfigTagDefaults;
  /** Effective explicit tokens captured at the source of a native portal. */
  tokens: Record<string, string>;
  motion: MotionConfig;
  keyboardAvoidance?: InputKeyboardAvoidance | null;
  /** 图片保存宿主能力；undefined 继承，null 显式禁用。 */
  imageSaveAdapter?: ImageSaveAdapter | null;
  imageEditorAdapter?: ImageEditorAdapter | null;
  hapticAdapter?: HapticAdapter | null;
  hapticFeedback?: HapticFeedbackOptions;
  /** @internal Scope captured with native portal configuration. */
  keyboardScope?: KeyboardStore;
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

## 源代码

[RootPortal 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [RootPortalHost 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [RootPortalHostRoot 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [RootPortalRoot 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [PortalTargetPart 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [PortalScope 组件源码](./sources/root-portal/RootPortal.tsx.txt) · [示例源码](./sources/root-portal/demo.tsx.txt) · [文档源码](./sources/root-portal/docs.md.txt)
