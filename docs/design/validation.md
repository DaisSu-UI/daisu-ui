# 视觉规范调整验证记录

## 2026-12-10 · UI 0.3.21 颜色来源同步

本轮替换已过时的按钮配色路径、提示组件兼容色表、控件私有颜色回退与地图选中标记颜色。Button 使用独立状态角色，正文和提示的可读 `*-text` 保留；以下旧版本按钮对比度派生记录为历史验收，不代表 0.3.21 的按钮政策。

隔离源码检出验证：138文件616项组件测试、174项Node脚本测试、15项文档契约检查、7项发布脚本测试均通过；类型检查、完整Demo/文档构建、独立安装/类型/Lynx4.0编译及 `ui:pack` 均通过。生成Token及94篇指南、287个消费示例检查通过。

Chromium计算样式复核：描边主按钮普通字色及边框浅色为 `#F86100`、深色为 `#FF812E`；模拟按压CSS状态分别为 `#E05700`、`#FF8D42`；禁用不透明度0.4且无交互类。局部主题覆盖由组件测试验证。按压取色使用状态类模拟，未将浏览器触摸命中计作通过，也未进行Android/iOS真机验收。日志、报告和截图位于 `/tmp/ui-colors-0321/`。


日期：2026-12-09。视觉实现验收基于0.3.17工作树完成，发布版本为0.3.18，Lynx 4.0基线不变；独立 UI 仓库运行，`DAISU_UI_AUTO_SYNC=0`。历史验收不等同于 npm 发布或业务工程验收。

## 自动检查

| 检查 | 结果 |
| --- | --- |
| `npm test` | 603项组件测试、152项Node脚本测试、15项文档契约检查通过 |
| `npm run test:types` | 通过，包含 Demo 公开 API 消费 |
| `npm run build` | 通过，包含原生 Demo、H5 Demo和文档站；121个文档页面、94篇生成指南、266个消费示例 |
| `node scripts/generate-design-tokens.mjs --check` | 通过，库内来源快照、控件几何、动效曲线与生成数据一致 |
| `node apps/docs/generate.mjs --check` | 通过 |
| `git diff --check` | 通过 |

视觉规范阶段覆盖按钮白色反色文字、普通及按压态背景派生、主题显式覆盖、命名颜色兼容、密码输入计数规则及控件热区；保留Slider真实拖动行为断言。测试环境模拟缺失的原生接口，不删除真实运行时逻辑。完整测试后仅调整了样板标题容器和说明文案，随后完成最新构建与定向浏览器复核。

## 视觉规范阶段浏览器复核（历史）

Chromium，明暗两主题；覆盖390标准宽度、240窄屏、800宽屏及100/150/200%字号组合。

| 范围 | 实测结果 |
| --- | --- |
| 80组主题、按钮、热区和样板检查 | 全部通过，0 pageerror；五种彩色语义的solid/soft/plain及真实按压、紧凑按钮可见尺寸与实际热区、Slider拖动和七种视口/字号组合 |
| 当时的按钮检查 | 实心按钮 3:1 和浅底、描边文字 4.5:1 为当时的检查项，均已退役 |
| 样板修复后14组复测 | 两主题、长标题、状态、元信息及表单操作自然换行；卡片与画布区分，未发生横向内容溢出 |
| Slider最终复核 | 两主题1px二级图标色边界可辨；拖动30→70，松开提示消失 |
| 文档与导航 | 场景字号/间距表可读；目录滚动后间距标题y=96；Text链接和侧栏往返正常，0 pageerror |

人工截图复核发现并修复：窄屏大字号标题被状态挤压、元信息列过窄、样板缺少画布与卡片层次、深色滑块轮廓偏弱，以及分区标题未与内容起点对齐。最后标题容器定向复核确认390px/100%下左起点x=16，与页面内容边距对齐，0 pageerror。

前一阶段曾完成103个入口、202个公共主题框架和4个全屏地图挂载检查，以及42组控件与10组文字/Portal检查；它们是历史基线，本轮没有重新执行全入口验收。历史产物保留在 `artifacts/visual-norm-completed/`，不能据此宣称本轮所有入口和原生端均已验证。

本轮脚本、报告及截图保存在本仓库忽略的 `artifacts/visual-norm-phase2/`；统计摘要见 [validation-summary.json](./validation-summary.json)。测试日志为 `/tmp/ui-visual-final-test.log`、`/tmp/ui-visual-final-test-types.log`，最新构建日志为 `/tmp/ui-visual-build.log`。这些文件不是生产或构建依赖。

## Wot 全局状态色复核（历史）

在上述视觉规范基础上，用户确认保留品牌橙，将全局confirm/success、alert及warning/danger改用Wot明暗状态色。来源和值集中维护在 `project-colors.tokens.json`，华为原始快照不改写；中性文字/背景继续使用已确认角色，info继续跟随品牌。

浏览器定向检查原40组通过，发现中性info的soft/plain按压态灰字对比不足；修复为既有font_secondary后，6组定向复测全部通过，0 pageerror。原4处按压对比分别提升为浅色5.565/5.560、深色6.046/6.935；彩色实心normal/pressed白字均大于3:1，彩色浅底/描边文字大于4.5:1。Tag、Progress和Text明暗各一处全局Token消费已取色核对。初轮报告保留在report-before-info-fix.json，最终修复报告为report-info-fixed.json。

Wot官网Demo的实际computed颜色与下载CSS相互核对，明暗截图和取色报告保存在 `artifacts/wot-button-review/`。本轮完整 `npm test`（603项组件、152项Node、15项文档契约）、类型检查与完整构建通过；新增全局uiThemes/uiTokens、SVG消费及局部覆盖隔离检查。日志为 `/tmp/daisu-wot-test.log`、`/tmp/daisu-wot-test-types.log`、`/tmp/daisu-wot-build.log`。这组结果覆盖本次新配色，前述80组检查和14组样板复测仍是前一配色阶段记录。

## 查看效果

- 项目规范：`http://127.0.0.1:3095/#/visual-guidelines`
- 真实内容样板：`http://127.0.0.1:3094/?theme=light&locale=zh-CN#/ui-demo/text`，下滑到“项目视觉样板”分组。
- 按钮：`http://127.0.0.1:3094/?theme=light&locale=zh-CN#/ui-demo/button`
- 将`theme=light`改为`theme=dark`查看深色。预览读取本次构建产物并禁用HTTP缓存。

本轮未进行Android/iOS真机验收。原生Bundle编译、浏览器及单元测试不能替代真机对系统字体、材质和触摸的验收。自定义尺寸/配色/动效保留公开API能力；官网原值与项目派生规则分别记录在 [visual-standard.md](./visual-standard.md)，场景选用规则见 [project-visual-guidelines.md](./project-visual-guidelines.md)。
## Cascader 级联多选修复（2026-12-11）

基于0.3.23的独立分支`fix/cascader-layout`验证：空摘要不挂载、清空最后一项后收起摘要、圆角已选标签、箭头使用icon_tertiary并支持显式颜色覆盖。组件内部维护列表收缩及不收缩的确认底栏；消费方仅通过公开CSS变量配置组合外距与背景。

UI测试139文件626项、其余Node门禁、Demo类型检查和Lynx/Web/文档构建通过。业务实页隔离预览覆盖明暗主题、100/150/200%字号、320×640/390×844/844×390及0/24/34px底部安全区，共7组；无选中摘要均未挂载，确认按钮完整可见且可确认，箭头垂直居中且距卡片右侧16px，回填标签使用Tag round。证据`/tmp/cso-region-layout-ui-web.json`。未进行Android/iOS真机验收，未发版；业务正式依赖保持0.3.23，3080仅使用隔离构建的本地预览产物。

同日补充：级联多选面板默认固定520px（不含外壳标题和安全区），可通过公开`--cso-ui-cascader-panel-height`配置；选中时中间列表让出摘要及间隔空间，清空后恢复列表高度。UI测试626项、Node门禁、Demo类型检查及Lynx/Web/文档构建通过；上述7组业务实页复测中，选择和清空前后弹窗顶边、高度、确认按钮位置均不变。例如390×844、100%字号、无底部安全区时弹窗高度均584px，列表从404px缩至364px，清空恢复404px。证据`/tmp/cso-region-stable-height-web.json`，仅Web隔离预览，尚无Android/iOS真机验收，未发布UI。
