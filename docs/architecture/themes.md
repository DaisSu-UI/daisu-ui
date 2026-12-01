# Daisu 主题与语义 Token

> 适用版本：0.2.0 正式版。这是 Daisu 自己的主题体系，借鉴 LUNA 的语义分层，不依赖或复制 LUNA 的主题包，也不声明提供 luna / lunaris 主题。

## 维护来源

`packages/daisu-ui/src/configTheme.ts` 是主题值的唯一来源。组件构建据此生成 `styles.css` 的默认变量；ConfigProvider、嵌套主题和原生 Portal 同样消费这份定义。不要分别修改 CSS 中的默认值、Provider 和导出的 Token 来维持三份颜色表。

## 语义分组

| 用途 | Daisu Token（CSS 前缀为 `--cso-ui-`） | 对应的 LUNA 思路 |
| --- | --- | --- |
| 页面背景 | canvas、canvas-ambient | canvas |
| 内容与浮层 | surface、surface-raised | paper、paper-clear |
| 柔和或半透明表面 | surface-muted、surface-veil、surface-film | neutral-faint、paper-veil、paper-film |
| 主要与辅助内容 | text、text-regular、text-muted | content、content-2、content-muted |
| 占位与装饰 | text-placeholder、text-faint | content-subtle、content-faint |
| 主操作 | primary、primary-pressed、primary-soft、on-primary | primary、primary-2、primary-muted、primary-content |
| 业务状态 | success / on-success、warning / on-warning、danger / on-danger、info / on-info | 背景与前景配对 |
| 轮廓与分隔 | line、line-strong、rule | line、rule |
| 遮罩 | backdrop-subtle、backdrop、backdrop-heavy | 同名的遮罩层级 |

这些是语义映射，不是对 LUNA 变量名的兼容别名。`line` 描述控件轮廓，`rule` 描述区域分隔；线宽由组件决定。

## 使用与覆盖

```tsx
import { Button, ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider
  theme="dark"
  themeVars={{ primary: '#9b7bff', onPrimary: '#ffffff', surfaceRaised: '#272536' }}
>
  <Button label="确认" />
</ConfigProvider>
```

```css
.brand-panel {
  background-color: var(--cso-ui-surface-raised);
  border: .5px solid var(--cso-ui-line);
}
.brand-heading { color: var(--cso-ui-text); }
.brand-description { color: var(--cso-ui-text-muted); }
```

浅色与深色使用相同的 Token 名称，主题切换发生在容器层。显式传入的 themeVars 会被后代继承；后代可局部覆盖，兄弟容器互不影响。原生 Portal 将来源容器的配置与变量一起带到挂载点。

自定义品牌建议使用带有独立名称的业务容器，并通过 ConfigProvider 的 themeVars 定义语义角色；不要在每个组件中复制 `.theme-dark` 分支。主操作色和前景色须配对覆盖。渐变是可选的产品视觉，可在业务层定义；Daisu 当前没有声称支持 LUNA 的 Lunaris 渐变契约。

## Primitive 与状态

Primitive / Part 不自动加载 Daisu CSS；自定义组合需要明确提供尺寸、间距、图标与布局。通用状态类包括 `ui-disabled`、`ui-loading`、`ui-active`、`ui-checked`、`ui-open`、`ui-leaving`、`ui-invalid`、`ui-readonly`，具体组件只输出其真实状态。

状态类不拥有全局视觉样式。Loading 组件的视觉根类为 `ui-loading-root`；不得给 `.ui-loading` 添加全局布局，否则任何处于加载状态的按钮与 Part 都会被影响。状态叠加时通过组件选择器明确优先级，禁用与加载优先于可交互反馈。

## 验证边界

Token 同步、类型与浏览器回归分别验证；Web 上的 Liquid Glass 是半透明回退。iOS 原生玻璃、Android 动画与原生键盘仍需目标宿主验收，不能用 H5 截图替代。
