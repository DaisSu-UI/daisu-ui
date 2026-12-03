# GitHub 工作流与发布前检查

适用于 DaisSu-UI/daisu-ui 和独立 CLI 仓库。GitHub 是发布源；GitLab 是分支镜像。

## 工作流职责

| 工作流 | 触发条件 | 通过条件与影响 |
| --- | --- | --- |
| UI validation | developer / main 推送和 PR | 干净安装、组件测试、类型、文档与 Demo 构建、独立消费包与打包门禁 |
| Publish UI to npm | `v*` 标签；手动 main 只预演 | 标签必须匹配组件版本，源码必须已合入 main；只有对应标签推送才真正发布 |
| Dependency and minimum Node checks | 依赖及相关源码变更；定时执行 | 安装、依赖安全审计与 Node 22.12.0 消费验证各自显示结果 |
| Documentation | developer / main 推送和 PR | site 和 flutter-template 均通过后，main 才部署 Pages；上游失败时 Pages 显示 skipped |
| Promote UI to npm latest | `npm-latest-v*`；手动 main | 只提升已发布且已进入 main 的版本，不代替首次发包 |
| CLI CI and npm release | CLI 的 developer / main、PR、`v*` 标签 | verify 完成后复用同一提交的已校验归档；仅对应标签执行 publish |

GitHub → GitLab 工作流已删除，分支镜像改为开发者本地 pre-push hook，配置见 [开发说明](../DEVELOPMENT.md#本地推送时同步-gitlab)。GitLab 不再参与 GitHub 作业，镜像失败只在本地提示。提交总检查显示红色时，先看工作流名称，再点 Details 查看第一个失败步骤。Pages 的 skipped 应追查 site 或 flutter-template，而不是直接重跑部署任务。

## 防止已有依赖掩盖干净安装错误

私有 demo 用 `@daisu-ui/ui: "*"` 引用同仓库的当前 workspace。不能在组件升版后，仍让 demo 固定指向上一版并沿用本地工作区链接。独立 starter 和业务消费者继续使用已发布的精确版本，不使用这项内部约定。

修改 package.json 或锁文件后先运行：

```sh
npm run check:install
```

该命令执行 npm ci 的 dry-run，校验依赖图和锁文件；不删除当前 node_modules，不执行安装脚本。它已加入 pretest，因此普通 npm test 也会先执行检查。它不能替代 CI 的真实 npm ci 和独立消费包验证。

遇到 `Missing: @daisu-ui/ui@旧版 from lock file`，修正 workspace 的依赖声明，再用 npm 更新锁文件；不要使用 --force 或 --legacy-peer-deps 掩盖缺失记录。确认干净安装预检通过后，再完成测试、类型、构建和 ui:check / ui:pack。

## 发布顺序

1. 同步根目录、组件包和锁文件的版本信息；更新 README、更新日志、生成文档与 CLI 快照。
2. 运行安装预检及现有质量门禁。CI 先执行 npm run ui:build 生成包的公开声明，再在组件测试前执行文档生成的 --check；共享 node_modules 的隔离检出也必须生成相同的第三方源码链接。生成命令结束后检查 git diff，提交正确的生成结果，保证工作区干净。
3. 将已验证的提交推送到 developer 和 main，再推送匹配版本的 v 标签。不要移动已推送的版本标签；修复采用新的补丁版本。
4. 在 Publish UI to npm / CLI CI and npm release 中核对发布步骤，再查询 npm 的精确版本、latest 和归档摘要。
5. npm 确认后，消费者从 registry 更新精确依赖及锁文件，测试构建通过再提交。不要用本地预览包的结果冒充 registry 安装结果。

自动发布不依赖另一仓库的源码、Agent 工具或本地技能。`DAISU_UI_AUTO_SYNC=0` 用于 CI，生成文档与离线快照须事先同步提交。

## 区分代码、凭据与监控错误

| 失败位置 | 先核对 |
| --- | --- |
| Install locked workspace dependencies / Install dependencies | npm ci 的首个错误；依赖声明与锁文件；不要先排查 GitLab |
| Check npm identity and package access | GitHub Repository Secrets 的 NPM_TOKEN 是否有效、有当前包的写权限；不把凭据写进源码或日志 |
| Verify version and accepted source | 标签、包版本、main 是否包含该提交 |
| Run component tests / Check types / Build documentation | 该步骤的首个断言或构建错误；构建生成文件是否已提交 |
| 本地 pre-push 提示镜像失败 | 本机 SSH、网络、GitLab 写权限和分支历史；GitHub 推送继续，不强推镜像 |
| 本地脚本查询 Actions API 得到 403 | 读取返回 message 和 x-ratelimit-*，区分权限与匿名配额耗尽；不把监控不可用等同于发布失败 |

Actions API 不可用时，可继续核对 npm 的精确版本和 dist-tags；文档部署可通过公开 content.json 的版本与 site-manifest.json 的源码提交核验。只有读取到明确的失败状态，或实际产物校验失败，才能判断对应阶段失败；保留超时边界，不能无限等待。

## 本次修复的边界

0.3.4 修复了已经复现的内部 workspace 版本失配，并明确安装步骤、任务超时和标签触发规则。依赖安全审计、真实测试失败、Secrets 过期、远端不可达和外部服务限流仍会按各自阶段报告，不能保证所有外部条件永远不失败。维护时保留这些检查，不通过跳过安装、校验或凭据检查来获得绿色结果。

## 文档示例检查的构建前置条件

文档示例通过 @daisu-ui/ui 及 motion / primitives / router 公开入口导入，类型声明来自组件包 dist。干净 Runner 在 npm ci 后尚无该目录，必须先 npm run ui:build，再 node apps/docs/generate.mjs --check。三个 UI 工作流均显式保留此顺序，并由 scripts/workflow-order.test.mjs 检查。不能用本机已有 dist 的校验结果代替干净环境验证，也不通过添加 any 或将示例导向源码来绕过公开入口检查。
