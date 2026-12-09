<p align="center">
  <img src="https://cdn.jsdelivr.net/npm/@daisu-ui/ui@0.3.19/dist/brand/logo.svg" width="120" height="120" alt="Daisu UI 袋鼠 UI Logo" />
</p>

<h1 align="center">Daisu UI · 袋鼠 UI</h1>

<p align="center">面向 ReactLynx 的移动端组件库</p>
<p align="center">原生元素 · TypeScript · 主题定制 · 深色模式</p>

<p align="center">
  <a href="https://www.npmjs.com/package/@daisu-ui/ui"><img src="https://img.shields.io/npm/v/@daisu-ui/ui?style=flat-square&amp;logo=npm&amp;color=FF6A00" alt="npm version" /></a>
  <a href="https://www.npmjs.com/package/@daisu-ui/ui"><img src="https://img.shields.io/npm/dm/@daisu-ui/ui?style=flat-square&amp;logo=npm&amp;color=FF6A00" alt="npm downloads" /></a>
  <a href="https://opensource.org/license/mit"><img src="https://img.shields.io/badge/license-MIT-FF6A00?style=flat-square" alt="MIT license" /></a>
  <a href="https://lynxjs.org/"><img src="https://img.shields.io/badge/Lynx-%E2%89%A5%204.0-FF6A00?style=flat-square" alt="Lynx 4.0 or later" /></a>
</p>

文档与交互示例：[Daisu UI 首页](https://daissu-ui.github.io/)。

> 当前正式版本为 `0.3.19`，完善密集表单与连续正文的排版，修复搜索垂直对齐、表单校验态和对话框入场裁切，同步视觉规范与使用说明；保留分页列表、统一玻璃材质、图片保存适配器和只读地图能力。从 beta 升级将包含 0.2.0 的破坏性 API 变更；升级前请阅读[组件架构与迁移说明](https://daissu-ui.github.io/#/component-architecture)。

## ✨ 特性

- **丰富的移动端组件**：覆盖基础布局、表单输入、数据展示、导航、反馈和媒体交互。
- **ReactLynx 原生元素**：基于 `@lynx-js/react` 与 `@lynx-js/lynx-ui`，保留 React 的组件开发方式。
- **完整的 TypeScript 类型**：提供组件 Props、事件、Ref 与独立入口的类型声明。
- **主题定制**：通过 `ConfigProvider` 和 CSS 变量统一外观，支持浅色、深色主题。
- **开箱即用的样式**：导入组件时自动加载 CSS，无需单独引入样式文件。
- **独立路由入口**：提供路由视图、导航 hooks 与宿主历史适配接口。
- **宿主能力可扩展**：上传、媒体和页面历史通过适配接口接入应用。

## 📦 安装

正式版本使用 npm 默认的 `latest` 渠道：

```bash
# npm
npm install @daisu-ui/ui@latest

# pnpm
pnpm add @daisu-ui/ui@latest

# yarn
yarn add @daisu-ui/ui@latest
```

需要锁定版本时：

```bash
npm install --save-exact @daisu-ui/ui@0.3.19
```

本包包含 UI 库的 ESM、保留 JSX 的组件、类型声明、CSS 和许可证。Demo、文档应用和 CLI 不随组件包发布。

## 🚀 快速上手

在已经配置 ReactLynx 的项目中，从公开入口导入组件：

```tsx
import { root } from '@lynx-js/react';
import { Button, ConfigProvider, RootPortalHost } from '@daisu-ui/ui';

function App() {
  return (
    <ConfigProvider theme="light">
      <RootPortalHost>
        <Button
          label="开始使用 Daisu UI"
          onTap={() => {
            'background only';
            console.log('Hello Daisu UI');
          }}
        />
      </RootPortalHost>
    </ConfigProvider>
  );
}

root.render(<App />);
```

组件入口自动加载样式。`RootPortalHost` 为弹窗、Toast 等浮层提供挂载位置，在应用根部配置一次，并放在同一个 `ConfigProvider` 内。

### 环境要求

| 依赖 | 版本 |
| --- | --- |
| Lynx 原生引擎 | 4.0 编译目标；原生能力待设备验收 |
| `@lynx-js/react` | `^0.126.2` |
| `@lynx-js/types` | `^4.0.0`；开发固定为 `4.0.0` |
| `@types/react` | `^18.3.0` |

使用 Rspeedy 的 `pluginReactLynx` 构建，设置 `engineVersion: '4.0'`、`enableNewGesture: true`、`enableCSSInheritance: true`，并通过 `@lynx-js/config-rsbuild-plugin` 的 `pluginLynxConfig({ enableCSSInlineVariables: true })` 启用行内主题变量。建议限制继承属性为文字相关属性，完整配置与全库检查见 [平台兼容性与接入说明](https://daissu-ui.github.io/#/compatibility)。组件包保留 JSX，由消费项目的 ReactLynx 编译器完成转换。

本仓库使用以下编译器 override，消费项目可保持相同工具链并重新安装依赖：

```json
{
  "overrides": {
    "@lynx-js/tasm": "0.0.53"
  }
}
```

编译目标不会升级宿主引擎。此前的 4.2 Bundle 须重新构建、替换远端文件并更新 Manifest 哈希，不能继续向 4.0 宿主下发旧产物。

## 🧩 组件一览

| 分类 | 部分组件 |
| --- | --- |
| 基础与布局 | Button、Text、Icon、Row / Col、Grid、Cell、Card |
| 表单与选择 | Input、Textarea、Form、Checkbox、Radio、Switch、Picker、Calendar、Upload |
| 数据展示 | Avatar、Badge、Tag、Table、Progress、Skeleton、CountDown、Swiper |
| 操作反馈 | Popup、Dialog、Toast、Notify、ActionSheet、Popover、Tooltip |
| 导航与滚动 | Navbar、Tabbar、Tabs、Sidebar、IndexBar、PagedList、Backtop |
| 媒体与工具 | Img、ImagePreview、RichText、VideoPreview、ImgCropper、QrCode、Signature |

组件、hooks 和类型统一从 `@daisu-ui/ui` 导入，按实际场景组合使用。

## 🎨 主题定制

通过 `ConfigProvider` 统一设置主题：

```tsx
import { Button, ConfigProvider } from '@daisu-ui/ui';

export function DarkExample() {
  return (
    <ConfigProvider theme="dark">
      <Button label="深色模式" />
    </ConfigProvider>
  );
}
```

主题变量与组件属性均有 TypeScript 声明。需要自定义品牌色、间距或圆角时，可使用 `ConfigProvider` 的主题配置及 CSS 变量。

## 🔌 公开入口

| 入口 | 用途 |
| --- | --- |
| `@daisu-ui/ui` | 组件、hooks、类型与主题 tokens |
| `@daisu-ui/ui/router` | 路由视图、路由 hooks 与宿主历史适配 |
| `@daisu-ui/ui/router/runtime` | 路由运行环境初始化 |
| `@daisu-ui/ui/router/location` | 无渲染依赖的地址编解码与历史类型 |
| `@daisu-ui/ui/utils` | 日期、轮播和按压状态等辅助 API |
| `@daisu-ui/ui/web` | 浏览器媒体、裁剪及二维码导出后端注册 |
| `@daisu-ui/ui/styles.css` | 兼容的独立样式入口，常规使用无需手动导入 |

### 浏览器媒体能力

在浏览器宿主挂载 `<lynx-view>` 前注册 Web 后端：

```ts
import { registerDaisuWebComponents } from '@daisu-ui/ui/web';

registerDaisuWebComponents();
```

`RichText`、`VideoPreview` 使用 `mediaMode="browser"`，`ImgCropper` 使用 `mode="browser"`。浏览器后端提供 HTML5 音视频播放、图片裁剪和二维码 PNG 导出；原生宿主需要实现对应适配。

### 路由接入

使用路由时，在加载路由逻辑前初始化运行环境：

```ts
import '@daisu-ui/ui/router/runtime';
import { RouterView, createRouter } from '@daisu-ui/ui/router';
```

使用 TanStack 路由树 API 时，在应用中直接声明 `@tanstack/react-router@1.170.46`，并将 `react`、`react/jsx-runtime`、`react/jsx-dev-runtime` 分别映射到 ReactLynx 对应的兼容入口。

## 📱 平台与宿主

Daisu UI 的原生引擎编译目标为 Lynx 4.0，浏览器使用 Lynx Web。布局、手势、性能和原生能力需要在目标设备验收，当前尚未完成 Android / iOS 全部组件的统一性能基线与完整真机回归。

上传通过 `UploadAdapter` 接入选图、上传和预览；路由通过 `RouterHistoryAdapter` 接入页面历史。网络请求、鉴权与业务会话由使用方应用负责。

## AI 与 CLI

独立的 [CLI 仓库](https://github.com/DaisSu-UI/cli) 提供离线组件查询、MCP 和消费端 Skill，通过 npm install -g @daisu-ui/cli@latest 安装，也支持 Git 源码和 tarball。先核对实际组件版本，再用 daisu info/doc/demo/token 查询；客户端一键接入使用 daisu agent init，仅 MCP 使用 daisu mcp init。

在 UI 仓库运行 npm run ui:docs:dev，可从 AI 菜单访问总览、LLMs.txt、CLI、MCP 与 Skills。CLI 快照不会因文档站或源码更新自动刷新；项目编译与原生能力仍需独立验证。

## 🤝 参与开发

源码见 [Daisu UI GitHub 仓库](https://github.com/DaisSu-UI/daisu-ui)。本地开发、验证命令与版本发布流程见 [开发与发布指南](https://github.com/DaisSu-UI/daisu-ui/blob/developer/docs/DEVELOPMENT.md)，文件来源和生成规则见 [维护清单](https://github.com/DaisSu-UI/daisu-ui/blob/developer/docs/MAINTENANCE.md)，组件版本变化可查看安装包内的 `CHANGELOG.md`。

GitHub 的 main / developer 更新会自动同步到 GitLab 同名分支；部署密钥与手动重试方式见开发与发布指南。

## 📄 开源协议

[MIT](https://opensource.org/license/mit)。第三方版权与改编说明见包内 `THIRD_PARTY_NOTICES.md`，Tabler 图标许可见 `dist/icons/LICENSE.tabler`。
### 跟随宿主字体

宿主先用 Lynx 原生字体管理器注册系统字体或随包字体，再通过 `ConfigProvider environment={{ fontFamily: '已注册的字体别名' }}`、initData 或 GlobalProps 下发。组件库以 `--cso-ui-font-family` 统一默认字体，嵌套配置和原生 Portal 同步继承；空字符串恢复平台默认。字体选择与 `fontScale/fontSizes` 独立，不叠加字号缩放。显式专用字体与图标字体保留自身设置。

系统字体能否获取取决于平台：Android 仅保证使用当前应用可见的默认 Typeface；iOS 安装字体不等于修改全局默认字体。需要特定字体时由宿主提供资源。UI 库不依赖 Flutter 业务桥，不宣称能提取任意用户安装字体文件。
