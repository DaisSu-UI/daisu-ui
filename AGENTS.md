# Daisu UI

Git 提交信息的标题和正文统一使用中文；技术名称、版本号和标识符保留原文。

开发前阅读 https://lynxjs.org/next/llms.txt，并按任务查阅 Lynx 官方文档。外部 Lynx 技能由开发者在本机按需安装和更新；`.agents/skills/` 不纳入版本控制，不作为构建或 CI 前提。

库代码位于 `packages/daisu-ui/src`；示例位于 `apps/demo/src/features/ui-demo`；文档位于 `docs/ui`，生成规则与示例说明位于 `apps/docs/guides`。生产包与独立构建不得硬依赖消费方业务工程或兄弟目录。组件包必须保留 JSX，公开入口自动加载样式；账号、Token、业务协议由宿主提供。

组件、依赖或构建配置修改完成后集中运行一次 `npm test`、`npm run test:types`、`npm run build`；纯文案修改按下文验证节奏处理。发布前保留 `npm run ui:check` 和 `npm run ui:pack` 门禁，只发布 @daisu-ui/ui workspace，apps 均为 private。浏览器自定义元素被 invoke 的方法同步返回可克隆值，异步结果通过带请求标识的事件传回。

## 执行范围与验证节奏

- 先用日志、截图或最小复现定位问题，再完成最小必要修复。只修改本次目标需要的文件、依赖和仓库；版本升级、发布、部署、示例整理与跨仓库同步须为目标所需且已有授权。
- 集中完成修改后统一验证；同一源码、依赖、配置及产物输入未变且检查已通过时复用结果。仅在检查失败、相关输入改变或新增证据表明需要复查时，重跑受影响的检查。
- 执行复合脚本前查看 package.json，识别内置构建、生成与同步，避免重复执行。共享产物的写入串行进行；独立的读取和检查可以并行。无需联动 CLI 时，代理构建使用 `DAISU_UI_AUTO_SYNC=0`。
- 纯说明和 AGENTS.md 文案修改只做差异及相关格式检查；修改文档生成来源时按维护清单生成并校验，不手改生成文件。不要为纯文字修改运行全量测试、构建或发版。
- 等待 CI 或注册表传播时说明正在等待什么，按合理间隔查询并持续报告进展；不因等待扩展任务范围。相同环境限制重复失败时保留证据，选择明确的替代验证或说明阻塞，避免反复试探。

保持 Daisu UI 示例的独立详情、明暗主题与交互标准；原生未支持的能力明确标注，不能用浏览器能力代替真机验收。FeedList 滚动后端变更须在目标设备完成性能回归。

组件 API、示例与 LLM 约束在本仓库维护；CLI/MCP/客户端和消费端 Skill 在独立 CLI 仓库维护。`apps/docs/ai/overview.md`、`cli.md`、`mcp.md`、`skills.md` 与 `cli-manifest.json` 由 CLI 的 `docs export` 生成，不手工编辑。默认本地构建可与已安装依赖的同级 CLI 自动协作，文档开发服务持续监听；单独检出时仍独立构建。可用 DAISU_UI_CLI_SOURCE 指定 CLI、DAISU_UI_AUTO_SYNC=0 关闭；CI 与 --check 只读验证，自动同步不得触发发布。

文件维护来源见 `docs/MAINTENANCE.md`。根目录 README.md / LICENSE 为唯一源文件，包内副本由组件构建同步。`docs/ui/llms.txt` 由 UI 文档生成器按真实组件与导航清单生成，不手工编辑；完整说明和逐组件约束分别维护在 llms-full.txt 与 COMPONENT_AI_NOTES.md。文档构建须通过页面、资源与章节链接校验，Markdown 导出应能被 AI 直接读取。

GitLab 分支镜像仅由本地 `.githooks/pre-push` 执行，首次克隆后运行 npm run git:setup 配置 GitHub / GitLab remote；不覆盖已有 hook。只镜像 main / developer，不强推、不删除分支、不镜像发布标签；镜像失败不阻断 GitHub 推送。使用本机 SSH 配置与 Agent，GitHub Actions 不再存取 GitLab 密钥或连接 GitLab。

## 工作流与版本升级

私有 apps/demo 通过 @daisu-ui/ui: "*" 使用本地 workspace，不固定为上一个发布版本。升级 UI 时同步根 package.json、组件 package.json 和锁文件的版本元数据；先运行 npm run check:install（npm ci 的无安装预检），再完成现有测试、构建和独立包门禁。已有 node_modules 下构建通过不能代替锁文件验证。UI 与 CLI 仅向已合入 main 的对应版本标签发布，已推送标签不覆盖。GitLab 镜像独立执行，不作为 npm 或 Pages 的前置任务。工作流与排错入口见 docs/ci/github-workflows.md。

## iOS 装饰层与弹层触摸

纯展示的水印、遮罩装饰同时关闭 Lynx 与 UIKit 原生交互：`user-interaction-enabled={false}`、`native-interaction-enabled={false}`；必要时 `flatten={false}` 保留隔离层。`event-through` 或 CSS `pointer-events:none` 不能单独作为原生滚动穿透的验收依据。禁止把不可交互父层包在按钮、输入或可滚动内容外。

弹层优先复用 Presence / Overlay 的统一生命周期；保留的隐藏层必须解除 Lynx/原生命中和 `consume-slide-event`，重新打开时恢复自身交互。不要通过强行启用所有 UIScrollView、重置所有原生识别器或改变全局手势策略来掩盖装饰层命中问题。回归包含打开、关闭、快速重开后底层实际滚动，原生结果与 Web 结果分开记录。
