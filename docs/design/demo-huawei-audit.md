# Demo 与手机官网规范的核对

> 本页保留整改前的历史基线，颜色表及“已获确认”仅反映当时决策。现行状态色已按用户确认改用 Wot 明暗配色，以 [项目状态色来源](./project-colors.tokens.json)和[项目视觉规范](./project-visual-guidelines.md)为准；不能据本页旧值设置默认主题。

审计基线结论：**整改前 Demo 尚未整体符合已采用的视觉规范**。库中已更新的 Token 和局部控件，与 Demo 保留的旧主题、页面框架和组件硬编码并存。此前的组件测试、构建与文字角色检查通过，不能证明整个 Demo 的设计数值已对齐。

下表保留整改前审计基线，表内“当前”均指当时的结果。此次整改已处理默认主题、公共框架、控件几何、颜色状态与 SVG 解析链路；自定义能力示例保留。最新映射和边界见 [规范落地记录](./visual-standard.md)。

## 范围与证据

对 `catalog.ts` 的103个入口逐一加载明暗主题，共206次首屏公共框架检查，390×844 CSS px、标准字号；均完成加载，无 pageerror。代表控件另取26条有效几何/样式记录。静态检查覆盖公共 styles.css、106个示例 TSX 文件及库中对应控件样式。

这不是全部示例的完整交互验收，也不是真机/无障碍认证。JSON 中控件外层的字号/字重不代表内部 text；文字结论使用实际 text 节点及源码。自定义颜色、尺寸、图标和动画的能力示例不能一律当作默认规范错误。

计数摘要见 [审计摘要](./demo-huawei-audit-summary.json)。原始记录及12张截图保存在本仓库被忽略的 `artifacts/visual-norm-audit/`；它们不是构建依赖。

## 明确不一致

| 项目 | 当前结果/源码 | 已采用依据 | 归属 |
| --- | --- | --- | --- |
| 页面画布 | Light #F7F8FA；Dark #1D1F29 | background_secondary：#F1F3F5 / #191A1C | Demo 公共 CSS 覆盖 |
| 卡片面 | Dark #000000 | comp_background_primary：#202224 | Demo 公共 CSS 覆盖 |
| 文本、分隔 | text=#1D1F29、muted=#4E5369 等旧值；未消费 font_* / comp_divider | 官网明确的四级文字与分隔 Token | Demo 公共 CSS 覆盖 |
| warning | 明/暗按钮实测 #F57F00 / #FFA94D；Tag 自身亦写死橙色 | 当时确认 warning：#E84026 / #D94838，橙色迁 alert | 当时待完成语义迁移；红色派生值待讨论 |
| 页面导航 | 公共导航44高、标题16/700；库 standard Navbar 也为44高 | 官网普通标题栏56；项目选用 Title_S=20/Bold | Demo 框架 + UI 库 |
| 分组标题 | DemoGroup 为16/600 | 本项目选用 Subtitle_L=18/Medium（CSS500） | Demo 公共 CSS |
| 示例内容标题 | ExampleBlock 为14/600 | 按已采用的内容副标题角色 Subtitle_M=16/Medium（CSS500）映射 | Demo 公共 CSS；属于项目角色选用 |
| 自定义内容卡片 | 分类折叠卡、二维码卡、富文本内容卡仍有8圆角 | 普通卡片/内容容器16 | Demo 公共 CSS |
| 纵向按钮组 | margin-bottom=10 | 官网按钮组间隔12 | Demo 公共 CSS |
| Tabbar | 平铺条目实测50高；Demo 外层底栏也为50 | 官网平铺48；悬浮56，安全区另计 | Demo 框架 + UI 库 |
| Popover 标准菜单 | 实测134宽（内容自适应），圆角20已正确 | 泛手机菜单固定224 | UI 库尺寸能力未对齐 |
| Toast 无图标单行 | 实测56高；bottom 使用 top:90% | 官网单行36；距底/导航条顶部80 | UI 库；中间位置示例属于额外可配置能力 |

依据：

- [色彩](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/color-0000001776857164)
- [文本排版](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/typography-0000002622688363)
- [圆角](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/corner-radius-parameter-0000002556468705)
- [标题栏](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/titlebar-0000001929628982)
- [底部页签](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/bottomtab-0000001956787789)
- [菜单](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/menu-0000001957001877)
- [按钮](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/button-0000001929683228)
- [即时反馈](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/toast-0000001929656648)

关键源码入口：

- [Demo 公共样式](../../apps/demo/src/features/ui-demo/styles.css)：主题33–81行、导航85–86、分类卡103、底栏140、公共标题152/154、按钮组163、二维码772、富文本780。
- [Notify 独立主题](../../apps/demo/src/features/ui-demo/examples/notify.tsx)：另通过 ConfigProvider 复制旧配色，根弹层继续呈现旧风格。
- [Tag 样式](../../packages/daisu-ui/src/tag.css)：warning 的背景、文字、描边均有硬编码。
- [Navbar 控制器](../../packages/daisu-ui/src/primitives/Navbar.tsx)、[Navbar 样式](../../packages/daisu-ui/src/navbar.css)。
- [Popover 样式](../../packages/daisu-ui/src/popover.css)、[Tabbar 样式](../../packages/daisu-ui/src/tabbar.css)、[Toast 样式](../../packages/daisu-ui/src/toast.css)。

## 已符合的部分

代表控件实测：普通 Button 圆角20、标准 Card 圆角16与卡间距12、方形 Avatar 和 Upload 圆角8、Popover 菜单圆角20。标准 Card 标题18/500、新 Text Title_S 为20/700，已接入角色字号。

上一轮 Text 的100/150/200%字号、明暗主题与 Portal 检查结果仍有效。但当前只有 Text 示例明确演示 typography；Demo 公共标题未切到角色 Token，不能据此宣布全站排版一致。

## 主题和 SVG 链路

Demo 公共 CSS 修改颜色，ConfigProvider/RootPortal 则传递另外一套 Token，存在页面和根弹层不同色的结构风险。Notify 复制旧主题只是局部补偿，应让 Demo 默认消费统一 Provider 主题；自定义主题只能放在明确标注的能力示例里。

还有源码级兼容问题待修：DemoIcon、ButtonGlyph、DemoRatingStar 直接把 tokens.primary 写入 SVG 字符串；primary 现在是 var(--cso-ui-brand) 引用，SVG 独立文档无法读取外层 CSS 变量。库 Icon 已有解析链路，Demo 自绘 SVG 需要复用公开 Primitives 的解析结果。此项是代码发现，不宣称所有图标均已在真机复现。

## 不擅自补值

以下只作为项目现有实现，不将其升格为官网标准：统一固定行高、所有字段统一高度、全部自定义卡片的内 padding、所有弹层的统一动画时长、warning 的按压/浅底/反色文字。角色名称、Token 数值与具体业务/示例角色映射要分别说明。

当时获确认并落实：warning 主色改官网红色，原橙色语义迁 alert；warning 按压色浅色 #D13A22、深色 #DD5A4C。当时红色浅底、浅底按压及反色文字仍待讨论。此段作为历史记录保留，后续已由 Wot 项目状态色与统一派生规则替代。

## 本轮整改结果

上述默认样式差异已逐项在库和 Demo 修正：移除旧主题覆盖，统一 Provider/Portal，修复SVG变量解析，Navbar56、Tabbar48/56、菜单224、Toast36/400/底部80、Dialog可滚动且宽上限400；分组和标题角色、通用容器圆角/按钮组间距统一。warning/alert以及红色派生前景/浅底已完成，见 visual-standard.md。原始基线不覆盖，新的实际验证见 [验证记录](./validation.md)。
