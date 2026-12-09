# UI 库视觉规范落地记录

本轮以已核对的华为手机官网规范为参考，结合实际内容与视觉验收调整 Daisu UI 默认主题。后续内容和组件的场景选用以 `docs/design/project-visual-guidelines.md` 为入口，本文记录来源和实现映射。库独立维护来源快照，不在生产、测试或构建中读取业务工程。

## 数据与来源

- [华为基础原表](./official-foundations.tokens.json)：原名、设备、场景、官网 URL、ARGB 原值与 CSS RGBA 转换值；保持原始来源记录。
- [项目状态色选择](./project-colors.tokens.json)：用户确认的 Wot 状态色来源和值，生成器据此覆盖运行时 confirm/warning/alert；不篡改华为原表。
- [生成器](../../scripts/generate-design-tokens.mjs)：从库内快照生成运行时数据；`--check` 检查过期。
- [运行时 Token](../../packages/daisu-ui/src/designTokens.ts)：默认 CSS、ConfigProvider、SVG 解析和 RootPortal 共用。

颜色采用 `--cso-ui-` 加角色名称的 kebab-case。品牌为浅色 #F86100 / 深色 #FF812E；文字、背景等保留已确认的华为角色，状态色采用用户选定的 Wot 配色并同步全局，名称保留而来源分别记录。字号以逻辑 CSS px 实现官网 vp 基准，交由 Provider 处理宿主系统字号；不随屏幕宽度整体缩放。

## 本轮已确定的映射

| 项目 | 采用角色/数值 | 处理 |
| --- | --- | --- |
| 画布、卡片 | background_secondary、comp_background_primary | 旧 canvas、surface 为引用别名 |
| 文本层级 | font_primary/secondary/tertiary/fourth | 旧 text/text-regular/text-muted/text-placeholder 为引用别名 |
| 品牌 | brand | 旧 primary 保留品牌语义 |
| 分隔 | comp_divider | 旧 line 为引用别名 |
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

统一派生规则继续用于 primary/success/warning/alert/danger/info：soft 为12%主色与88%当前容器混色；pressed 将官网 interactive_pressed 的25/255黑色（浅色）或白色（深色）遮罩合成到项目主色；soft-pressed 在浅底再叠加同一遮罩。danger 完整兼容 warning；箭头使用 icon_tertiary，加强分隔线、divider 和 rule 使用 comp_divider。实心按压不额外降低 opacity。

浅底文字保持原色色相并调整明度，针对普通容器/浅底/浅底按压求4.5:1以上对比度。实心彩色按钮使用官网反色文字角色 font_on_primary，保持白字；中性底按钮使用深色文字。用户确认以3:1为项目按钮验收底线，对不足的按钮底色派生更深背景，并同时检查普通和按压态；项目选定的品牌及全局状态色基色不变；华为原始快照仍单独保留。按钮背景通过 button-<tone>-bg / button-<tone>-pressed-bg 单独承载，不再自动把按钮文字换成黑色。

官网UX原文区分图标/标题大于3:1与正文大于4.5:1，没有在该段单列全部按钮的统一阈值。3:1按钮政策是本项目决策，不把它描述成官网独立按钮规定。默认不透明组合的结果不保证任意自定义透明色或图片底可读；显式 themeVars 优先。

Wot 状态色选用、12%、派生浅底和按钮对比度背景都是 Daisu 项目适配，华为原始快照仍保留原值。原来非 warning 的浅底/按压旧值已由统一规则替换。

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
