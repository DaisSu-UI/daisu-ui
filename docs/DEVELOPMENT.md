# Daisu UI 开发与发布指南

所有命令均在仓库根目录执行。返回 [项目首页](../README.md)。

独立的 ReactLynx 组件库、组件 Demo 和 API 文档仓库。

- `packages/daisu-ui`：发布到 npm 的 `@daisu-ui/ui` 组件包，保留 JSX、类型声明及自动样式加载。
- `apps/demo`：独立 Lynx / 浏览器示例，示例源码的唯一维护位置。
- `apps/docs`：API 文档站、源码面板与内嵌 Demo。
- `docs/ui`：组件文档、LLM 约束与平台能力说明。
- `fixtures/ui-consumer`：独立 tarball 消费验收工程。

```bash
npm ci
npm test
npm run test:types
npm run build
npm run ui:check
npm run ui:pack
```

```bash
npm run ui:demo:dev  # http://localhost:3091/#/ui-demo/index
npm run ui:docs:dev  # http://localhost:3090
```

文档开发服务默认监听 `0.0.0.0:3090`，同一局域网可使用 `http://<本机局域网 IP>:3090` 访问，内嵌 Demo 共用此地址。可用 `DAISU_DOCS_HOST` 和 `DAISU_DOCS_PORT` 调整监听地址与端口；仅需本机访问时，执行 `DAISU_DOCS_HOST=127.0.0.1 npm run ui:docs:dev`。

Demo 支持组件独立路径与深色模式，文档站可从 iframe 独立打开 Demo。文档产物为静态文件；同级 CLI 已安装开发依赖时，文档开发服务会监听组件、示例和 Markdown 并自动重建，刷新浏览器查看。单独检出 UI 或关闭自动同步时，修改后需重新执行构建。构建指南源文件位于 `apps/docs/guides`，平台接入补充说明位于 `apps/docs/guides/platform-notes.mjs`。

浏览器宿主需通过 `@daisu-ui/ui/web` 注册媒体、裁剪和二维码导出后端；Flutter 宿主能力由使用方提供。真实平台支持范围见 [媒体能力](ui/MEDIA_CAPABILITIES.md)。

仅发布 `@daisu-ui/ui` workspace；Demo 和文档均为 private；CLI/MCP 在独立仓库维护。消费项目使用 npm 版本、Git 安装 Tag 或 tarball，通过公开 API 使用组件。

主仓库为 `git@github.com:DaisSu-UI/daisu-ui.git`。本机使用 `github` 远程；直接从 GitHub 克隆时通常为 `origin`。日常代码和版本标签推送 GitHub，main / developer 由文末的本地 pre-push hook 镜像到 GitLab。

文件的唯一维护来源、生成命令与本地产物清单见 [文件维护清单](MAINTENANCE.md)。

## npm 安装

组件包名为 **`@daisu-ui/ui`**，beta 版本这样安装：

```bash
npm install @daisu-ui/ui@beta
# 固定版本，升级或回退时显式指定版本号
npm install @daisu-ui/ui@0.1.0-beta.7
```

```tsx
import { Button } from '@daisu-ui/ui';
import { RouterView } from '@daisu-ui/ui/router';
```

组件入口自动加载 CSS。消费项目须具备 ReactLynx 工具链及满足 peerDependencies 的依赖，Bundle 使用 `engineVersion: '4.0'`，开发类型固定 `@lynx-js/types@4.0.0`；原生能力仍需设备验收；旧工具链需要在项目根添加 `"overrides": { "@lynx-js/tasm": "0.0.53" }`。安装后提交消费项目的 `package.json` 和 `package-lock.json`。

npm 只发布 `packages/daisu-ui` 构建的 UI 库：`dist/`、类型声明、样式、README、更新日志与许可证。不发布根 workspace、Demo、文档站、CLI/MCP、测试或 TSX 源码。

## 开发与发布分支

| 分支 | 用途 |
| --- | --- |
| `developer` | 日常组件、示例和文档开发 |
| `main` | 已验收源码；版本标签从此创建 |
| `npm-dist` | 可选的 Git 安装产物，由发布脚本维护 |

GitHub Actions 为 UI 的自动验证和 npm 发布入口；GitLab 自动发布保持关闭，GitCode 的待开通工作流已移除。

完整的 `NPM_TOKEN` Repository secret、保护分支及标签、验证和发布步骤见 [GitHub npm 发布指南](ci/git-release.md)。工作流位于 `.github/workflows/ci.yml` 与 `.github/workflows/release.yml`：developer/main 推送和 PR 仅验证，`v<组件版本>` 标签推送在完成验证后发布 npm。main 上发布配置变更会自动预演，也可在 GitHub Actions 中手动选择 main 运行发布预演；main 只执行 dry-run，不创建 npm 版本。

本地有 `github` 远程时优先校验 `github/main`，从 GitHub 直接克隆时校验 `origin/main`。发布前先将 developer 合并到 GitHub main 并验收，再推送新版本标签。GitHub 的发布密钥需在网页设置中配置，不会由 Git 推送携带。

## AI 与 MCP

AI 工具由独立的 `@daisu-ui/cli` 提供（[CLI 源码](https://github.com/DaisSu-UI/cli)，SSH：`git@github.com:DaisSu-UI/cli.git`），支持离线查询、全文搜索、项目检查、MCP 和消费端 Skill。使用方式见 [AI 总览](../apps/docs/ai/overview.md)、[CLI 工具](../apps/docs/ai/cli.md)、[MCP 接入](../apps/docs/ai/mcp.md) 与 [AI Skills](../apps/docs/ai/skills.md)。

这些接入页面由 CLI 生成并提交到本仓库。两端按 `DaiSu-UI/{daisu-ui,cli}` 同级维护且开发依赖已安装时，正常构建自动同步，文档开发服务持续监听并更新，刷新浏览器查看；无需再单独运行同步命令。单独检出 UI 时使用已保存资料构建并验证摘要，CI 只读校验。组件文档、LLM 约束与维护者 AGENTS 由本仓库维护；外部 Lynx 技能由开发者在本机按需安装和更新。同步与检查流程见 [独立仓库开发](ui/WORKSPACE.md)。

推荐将 UI 与 CLI 按 `<workspace>/{daisu-ui,cli}` 并列检出；工具和构建不依赖固定的本机路径。CLI 推荐通过 npm install -g @daisu-ui/cli@latest 安装，也支持 Git 源码或 tarball；接入、版本选择、客户端配置及验证步骤以 AI 页面为准。

## 本地推送时同步 GitLab

GitHub 是发布源，GitHub Actions 不再连接 GitLab。首次克隆后在源码仓库执行一次：

```sh
npm run git:setup -- --github github --gitlab origin
```

脚本安装仓库内的 `.githooks/pre-push`，将 remote 名称写入本仓库的 Git 配置；发现已有自定义 hook 时停止，不覆盖。CI 和 npm 包使用者不安装该 hook。

以后向配置的 GitHub remote 推送 main / developer 时，hook 会先尝试将相同提交普通推送到 GitLab 同名分支，再继续 GitHub 推送。不同步标签、不删除分支、不强推；其他分支不镜像。镜像最多等待 20 秒，网络不可达或分支分叉只会提示失败，不阻断 GitHub 推送及后续 npm 发布。GitHub 推送随后失败时，GitLab 可能已收到提交；修复后重新推送 GitHub 即可。

本地镜像使用开发者现有的 SSH 配置、SSH Agent 和 known_hosts，不读取 GitHub Secrets。新机器需先确认 GitLab SSH 权限和主机指纹；不关闭主机校验，也不将私钥写入仓库。原 GitHub 同步专用的 Secret / Deploy Key 已不再使用，可在确认未被其他工具使用后移除。

GitLab 分支分叉需先协调合并再重试。可用 `DAISU_SKIP_GITLAB_MIRROR=1 git push <GitHub remote> ...` 临时只推 GitHub。npm 发布仍由 GitHub 版本标签触发，验证与文档部署保留现有流程。
