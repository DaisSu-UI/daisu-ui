# UI 库视觉规范落地记录

本轮以已核对的华为手机官网规范为参考，结合实际内容与视觉验收调整 Daisu UI 默认主题。后续内容和组件的场景选用以 `docs/design/project-visual-guidelines.md` 为入口，本文记录来源和实现映射。库独立维护来源快照，不在生产、测试或构建中读取业务工程。

## 数据与来源

- [华为基础原表](./official-foundations.tokens.json)：原名、设备、场景、官网 URL、ARGB 原值与 CSS RGBA 转换值；保持原始来源记录。
- [项目状态色选择](./project-colors.tokens.json)：用户确认的 Wot 状态色来源和值，生成器据此覆盖运行时 confirm/warning/alert；不篡改华为原表。
- [生成器](../../scripts/generate-design-tokens.mjs)：从库内快照生成运行时数据；`--check` 检查过期。
- [运行时 Token](../../packages/daisu-ui/src/designTokens.ts)：默认 CSS、ConfigProvider、SVG 解析和 RootPortal 共用。

颜色采用 `--cso-ui-` 加角色名称的 kebab-case。品牌为浅色 #F86100 / 深色 #FF812E；文字、背景等保留已确认的华为角色，状态色采用用户选定的 Wot 配色并同步全局，名称保留而来源分别记录。字号以逻辑 CSS px 实现官网 vp 基准，交由 Provider 处理宿主系统字号；不随屏幕宽度整体缩放。

## 默认样式来源核对

| 项目 | 原文与当前实现 |
| --- | --- |
| 按钮对比度 | 华为《UX 通用标准》2.1.4.1 推荐图标或标题文字与背景大于 3:1、正文大于 4.5:1。华为组件《按钮》给出了按钮类型、状态和响应式布局。Daisu 彩色按钮用语义基色和相应的按压色，状态样式参考 Wot。 [UX 通用标准](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/ux-guidelines-general-0000001760708152) · [按钮](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/button-0000001929683228) |
| 触控尺寸 | 华为 §2.1.3.3 对手机、平板和折叠屏主要交互目标要求至少 40×40vp，推荐 48×48vp。Daisu 的 mini/small 按钮可见高度 28/32px、实际占位 40px，以及在控件布局中预留热区的方法，均为项目实现。紧凑单行输入的清除按钮按字段行高布局。 [UX 通用标准](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/ux-guidelines-general-0000001760708152) |
| 色彩与图标 | 华为原表的品牌蓝为 `#0A59F7` / `#317AF7`。Daisu 使用品牌橙 `#F86100` / `#FF812E`，相关角色沿用原表 Alpha。全局成功和警示基色来自 Wot，组件内置 SVG 图标来自 Tabler。 [华为色彩](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/color-0000001776857164) · [状态色记录](./project-colors.tokens.json) · [第三方声明](../../packages/daisu-ui/THIRD_PARTY_NOTICES.md) |
| 排版与间距 | 华为手机表提供 `Body_M` 14/Regular、`Body_L` 16/Medium，手机 `Caption_S` 的字号为空，8vp 对应穿戴。Daisu 选择密集字段 14/400/20、连续阅读 16/400/24、手机 `Caption_S` 8/500，并采用 Card 标题与说明间隔 4px。华为《间隔参数》的泛手机主次文本上下间隔示例为 2vp。 [华为文本排版](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/typography-0000002622688363) · [华为间隔参数](https://developer.huawei.com/consumer/cn/doc/doccenter-ux-design/interval-parameter-0000002562577161) |
| 几何与动效 | 已对照华为原文核对 21 条控件几何及热区记录，以及标准、减速两条曲线。Daisu 将所选几何值映射为逻辑 CSS px，将标准曲线用于通用 Presence，组件时长和手势弹簧按项目场景实现。 [控件几何](./component-geometry.json) · [动效曲线](./motion-curves.json) |

## 本轮已确定的映射

| 项目 | 采用角色/数值 | 处理 |
| --- | --- | --- |
| 画布、卡片 | background_secondary、comp_background_primary | 旧 canvas、surface 为引用别名 |
| 文本层级 | font_primary/secondary/tertiary/fourth | 旧 text/text-regular/text-muted/text-placeholder 为引用别名 |
| 品牌 | brand | 旧 primary 保留品牌语义 |
| 分隔 | comp_divider | 浅色采用 Wot 复杂表单的 `#E5E6EBFF`。旧 line 为引用别名 |
| Navbar、Popup、Dialog、ActionSheet、Picker、DatetimePicker 标题 | Title_S：20 / Bold | CSS 字重实现映射为700 |
| Card 内部标题 | Subtitle_M：16 / Medium | CSS字重500、行高24；外置分区使用18 |
| Card 连续正文 | 16 / 400 / 24 | 原Body_L角色不变，阅读场景显式选常规字重 |
| Card 头部/正文留白 | 顶部与左右16 / 正文16 | 有头部时正文顶部8，标题与描述4；旧10/12为历史值 |
| 密集输入、FormItem 标签/值、选择文字 | Body_M：14 / Regular | 400字重，常规行盒20；保留显式组件参数优先级 |
| 普通卡片/内容容器 | 16 | Card、插入式 CellGroup |
| 图片及小容器 | 8 | Upload 缩略图与边框、方形 Avatar |
| 按钮/菜单 | 20 | 普通 Button、Popover；显式胶囊形仍由 round 控制 |
| 顶层弹出容器 | 32 | 圆角 Popup、Dialog、FloatingPanel、Picker、DatetimePicker |
| 标签 | 4 | 普通 Tag；显式圆形/标记变体保留形状 |
| 卡片间隔 | 12 | 标准 Card 外间距 |
| 主次文本上下间隔 | 4 | Card 标题与说明 |

通用圆角不能覆盖明确形状：rectangle 保持直角，圆形按钮/头像保持圆形。未把所有出现的8/16/24机械替换；骨架、进度条、地图覆盖按钮、滚动指示器等须依据自身场景。

用户确认重定义旧 `uiTokens.radius`：small=8（图片/小容器）、medium=16（卡片/内容）、large=32（顶层面板）。三个字段只表示容器层级；按钮/菜单20、标签4使用对应官方圆角 Token。与旧6/8/12相比属于公开数值变更，消费方不可将 large 当作按钮圆角。

## Text.typography

`Display_L/M/S`、`Title_L/M/S`、`Subtitle_L/M/S`、`Body_L/M/S`、`Caption_L/M/S` 均传完整角色名，例如 `Title_S`。

角色只设置字号与字重；`size`、`bold`（包括 false）、`lineHeight` 显式参数优先，`type/color` 保持独立。角色未指定时保留旧 Text 用法。使用自然行高，未编造固定行高表；继续使用宿主字体，不强制加载 HarmonyOS Sans。字号和字重分别通过 `--cso-ui-title-s-font-size`、`--cso-ui-title-s-font-weight` 等变量覆盖。

`Caption_S=8 / Medium` 是用户本轮确认的手机项目扩展；官网手机表未提供该值，官网原始记录保持空值。CSS 字重500为项目实现映射。8px不作为正文、关键字段或主要操作字号。

用户确认密集表单标签、字段值、输入和单多选文字采用Body_M 14/400，常规行高20；不再将这些场景统一设为Body_L 16/500。普通Cell、FormItem与输入组件的默认排版从公共层维护；large等显式尺寸保留公开能力。列表标题和Card内部标题16/500、外置分区18/500、页面/弹层20/700、阅读正文16/24常规400保持。Body_L官方原角色仍为16/Medium，连续阅读通过Text bold={false}显式选用400，不把整段长文加成标题字重。密集表单是现有Body_M的场景选用，非新增官网文字角色。

## 颜色状态的项目适配

华为原始快照仍保留 warning #E84026/#D94838、alert #ED6F21/#DB6B42、confirm #64BB5C/#5BA854。它们是来源记录，已不代表本项目默认状态色。

用户确认全局状态色采用 Wot（以下均为浅色/深色）：confirm/success 青绿 #12B886/#59CDAA，alert 映射 Wot warning 橙 #F57F00/#FFA94D，warning/danger 映射 Wot danger 红 #F14646/#FB7C7C。来源是 Wot 官网按钮 Demo 实测；项目选择集中存放于 project-colors.tokens.json，经生成器应用到全局角色，不另建 Button 私有基础色。品牌保留，info 仍映射 font_emphasize；中性文字、背景不随 Wot 按钮示例一起替换。

共享 `soft` Token 混入 12% 语义基色，`pressed` 和 `soft-pressed` 使用华为 `interactive_pressed` 的 25/255 遮罩，由 Daisu 合成到对应底色。成功和警示按钮的按压色及柔和底取自 Wot。主按钮使用品牌橙，并以同色浅底表达按压。`danger` 兼容 `warning`，箭头使用 `icon_tertiary`，分隔线使用 `comp_divider`。

共享 `*-text` Token 按 4.5:1 派生可阅读的语义字色。彩色描边、虚线、柔和与文字按钮的标签和描边采用语义基色及按压色。实心彩色按钮使用语义基色和华为反色文字角色 `font_on_primary`。中性底按钮使用深色文字。

显式 `themeVars` 优先。按钮的按压态和柔和态出处见 [Wot Button 示例](https://wot-ui.cn/demo/?timestamp=1796864879089#/subPages/button/Index)。

共享语义色和 Button 专属状态色分别维护。华为原始色表另存于来源快照。

## 控件与 Demo 对齐

| 场景 | 默认值/规则 |
| --- | --- |
| Navbar | 内容56；Title_S 20/Bold；状态栏安全区另计 |
| Tabbar | 平铺48、悬浮56；系统底部安全区另计 |
| 悬浮 Tabbar 宽 | 小于600宽：2项168、3项248；600起：184/272；4项上限328、5项起上限360；窗口左右各16 |
| Popover 菜单 | 224宽、20圆角、16正文；窗口左右各16，长文换行 |
| Toast | 默认底部安全区上方80；单行最小高36；最大宽400/窗口减32；长文增高 |
| Dialog | 窗口减32且最大400；32圆角；可用视口90%高度上限，内容滚动；3个以上操作默认纵向 |
| 按钮组 | 最大448、间隔12；按钮默认20圆角；实际点击占位至少40×40，mini/small可见28/32 |
| 分段器 | 最大448，选项实际热区至少40；不因统一热区改变选项语义 |
| Demo 框架 | 页面导航56、标题20/700；分组18/500、示例标题16/500；画布与卡片使用统一主题 |

控件原始来源、片段、单位和适用场景见 [控件几何来源](./component-geometry.json)。字号与导航/底栏内容区、占位同步跟随系统字号；OS安全区不缩放。Demo 默认配色不再复制旧主题；SVG 通过公开 IconRoot 解析颜色，根弹层继承 Provider。自定义颜色、尺寸、动效示例保留 API 展示用途，不能当作规范默认值。

## 保留的实现边界

项目组合的文字角色与间距由实际内容分析确定，详见项目视觉规范；既有控件的兼容内边距不冒称统一组合值。通用 Presence 采用官网指导的标准曲线 (0.4,0,0.2,1)，来源见 motion-curves.json；专门手势弹簧、时长及原生材质继续按场景维护，不把示例参数升级为全库默认值。

本轮按实际内容区分密集字段与连续阅读：Card长正文使用16/24、常规400及font_primary，短摘要14/20及font_secondary，内部标题16/500；密集表单14/400由公共控件维护。Cell辅助描述保持可读的font_secondary，并为密码输入隐藏字数计数器。热区在实际布局中保留空间，避免扩大后相互覆盖；原生与Web都需检查事件实际绑定区域。

本次字号审查不自动触发发版或升级Lynx 4.0；业务主题与状态印章由所属工程按规范另行维护。原生效果须单独验收，Web/单元测试不等于真机通过。
