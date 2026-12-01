# 组件分层与迁移

> 适用版本：0.2.0 正式版。全部公开组件采用共享行为 Root 与结构 Parts，包含破坏性 API 变更。文档分别标注源码实现与平台范围；版本发布不代表全部宿主和参数组合均已完成性能验收。

## 分层契约

| 层 | 入口与职责 | 不负责的内容 |
| --- | --- | --- |
| Primitive | `@daisu-ui/ui/primitives`；受控/非受控状态、禁用、异步取消、事件、弹层堆叠 | 品牌颜色、尺寸、圆角、默认图标 |
| Part | 同一 Primitives 入口；可独立组合的结构节点及状态类 | 自动补上默认视觉设计 |
| Daisu 主题组合 | `@daisu-ui/ui`；组合 Primitive/Parts，加载默认样式，使用语义 Token | 重新实现 Primitive 的业务状态机 |
| Motion | `@daisu-ui/ui/motion`；完整官方 `@lynx-js/motion` API 与共享动画组合 | Motion Mini、浏览器 `motion.div`、未适配的 DOM 手势 API |

默认主题与自定义主题消费同一套行为。独立 Primitives 入口不导入默认样式；自定义 Parts 的布局、尺寸、图标、颜色和过渡必须显式提供。不要给每个现有组件机械增加一个指向旧组件的 Primitive 别名。

## 已实现与迁移清单

逐项状态维护在 [完整组件清单](component-migration.json)。`implemented` 表示源码已分层，不表示已通过全部交互或真机验收；`removed` 表示旧接口已经删除，replacement 给出替代组合。组件合并、删除或改名时同时更新清单。

- Button：交互归 ButtonRoot；Label/Icon/Loading 独立组合，默认 Button 复用同一实现。
- Switch：值、禁用和异步守卫归 SwitchRoot；Track/Thumb/Label 独立组合。
- Popup：受控关闭、遮罩点击和堆叠归 PopupRoot；Backdrop/Anchor/Content/Close/Header/Title/Body 分开，离场完成后释放层级。
- Dialog：草稿、输入验证和旧异步结果失效归 DialogRoot；Input/Confirm/Cancel/Close 及内容 Parts 独立使用。
- Presence：基于完整 Motion 的进出生命周期；Transition 只提供 Daisu 视觉预设。
- Card、SectionTitle、Divider、Text、Gap：默认视觉组合使用独立结构 Parts。

所有保留的公开组件均由清单映射到实际 Root；不得根据命名规则猜测接口。Input 与 Textarea 共用 TextFieldRoot，Transition 共用 Presence，ConfigProvider 使用 ConfigRoot，避免增加空转的同名 Root。

对于复杂组件，Root 通过必填的 render(state) 提供行为、状态、ref 和事件，结构 Parts 由调用方组合。FormRoot / FormItemRoot、RadioGroupRoot、CheckboxGroupRoot、RowRoot、GridRoot、StepsRoot、StickyBoxRoot 和 DropMenuRoot 都在行为层提供 Context，自定义组合无需借助主题组件才能注册或读取分组状态。

所有结构 Parts 明确接收 className / style / state / ref 及相应 Lynx 元素参数；标准组件使用同一批 Parts，默认 CSS 只从根入口加载。

## 状态样式

| 状态类 | 含义 | 当前使用者 |
| --- | --- | --- |
| ui-active | 正在按压 | Button、Switch 的 Root 与 Parts |
| ui-disabled | 显式禁用 | Button、Switch 的 Root 与 Parts |
| ui-loading | 加载或等待确认 | Button；Switch 的 loading/pending |
| ui-checked | 当前选中 | Switch 的 Root 与 Parts |
| ui-open | 目标为打开 | Presence |
| ui-leaving | 正在离场 | Presence |

禁用/加载期间不得触发业务操作。组合状态的样式顺序需显式设计，例如禁用优先于按压。Part 必须位于对应 Root 内；误用时会报告明确错误。Root 的 className 可以接收状态函数，但函数仅用于纯渲染，不得调用宿主 API。

## 主题与 Motion

通过 ConfigProvider 的 theme/themeVars 管理语义化 Token，不在每个组件里复制浅色/深色分支。主题值与 LUNA 概念映射见 [Daisu 主题与语义 Token](themes.md)。共享材质使用 `--cso-ui-glass-background`。RootPortal 携带主题、语言、组件默认值及 Motion 配置。

```tsx
import { Button, ConfigProvider } from '@daisu-ui/ui';

<ConfigProvider motion={{ reducedMotion: true }}>
  <Button label="确认" />
</ConfigProvider>
```

`motion.enabled=false` 完全关闭共享动画。`motion.reducedMotion=true` 保留短暂透明度反馈：Presence 以最多 150ms 淡入淡出，按压反馈使用 100ms 透明度变化，移除位移、缩放和弹簧反馈；两者可以独立设置。宿主需将系统“减少动态效果”设置传给配置；目前不自动读取 Android/iOS 系统设置。直接调用底层 Motion API 时，由调用方读取配置并选择简化动画。

完整 Motion 保留官方全部公开 API。元素样式使用 animateStyles，由完整 Motion 插值并调用 Lynx 样式写入；H5 的 DOM 类型判断不再影响 Daisu 动画。持续数值、颜色、关键帧与弹簧均走主线程；官方数值、MotionValue、派生值和序列仍可直接使用。animateStyles / animate 的 duration 以秒为单位，Presence / Transition 的 duration 以毫秒为单位。

完整 Motion 使用主线程 ref 和 `'main thread'`；业务回调仍在后台。禁止逐帧 setState，动画中断、关闭和卸载要停止旧动画，异步完成回调要校验请求。按压动画独占当前节点 transform，业务位移放在外层。完整 Motion 的官网概念不等于当前安装版本的全部 Web API；以本包类型与公开导出为准。

## 破坏性变更与删除策略

允许删除旧接口，不增加新旧参数优先级适配。每次删除须同时完成：默认组件和 Demo 调用迁移、API 文档、CLI 提取快照、类型/交互回归。尚未迁移的旧接口不能提前从文档中假装消失，也不能在 CLI 中建议新版替代接口给旧版本使用者。

已删除 NumberStepper、SyncedInput、SyncedTextarea 和 Form*Row：依次迁移到 InputNumber、Input、Textarea 和 FormItem 组合。RadioGroup 删除 options，改为 Radio 子项；Tabs 删除 options 和旧 Props 类型，统一为 TabsProps.items。ConfigProvider 删除 button.type / variant=base、colorTheme、buttonPrimaryBgColor 等重复别名，使用 button.tone / variant=solid、primary、buttonPrimaryBg。

当前已替换的动画接口：Transition 的六个 enter/leave CSS class 参数移除；自定义动画改为 `initial / enter / exit`。`duration` 使用毫秒数或分方向毫秒对象，关闭动画传 0，不再接受布尔值。Fab 和动画 Demo 已同步迁移。底层 Presence 由真实动画完成驱动，不使用定时器猜测离场时刻。

## CLI 与版本

0.2.0 为正式版快照，不覆盖 beta.10 的历史数据。CLI 从实际包 exports 和类型提取新入口及接口；查询以 importFrom 为准。消费项目安装旧版本时继续选择对应历史快照，查询新版接口时选择0.2.0。

```sh
daisu info ButtonRoot --version 0.2.0
daisu info SwitchRoot --version 0.2.0
daisu info Presence --version 0.2.0
daisu doc Button --version 0.1.0-beta.10
```

UI 文档是组件 API 的唯一维护来源；CLI Skill 不另写一套参数表。同步与只读检查：

```sh
npm run sync -- --ui-dir /absolute/path/to/daisu-ui
npm run sync -- --ui-dir /absolute/path/to/daisu-ui --check
```

## 验证边界

类型检查证明接口可编译；浏览器测试证明对应浏览器行为；Lynx Bundle 构建证明编译目标。它们均不能代替真机动画、输入、手势、读屏及性能验收。当前环境若阻止测试所需监听端口，保留失败记录并标记未执行，不填“通过”。发布和升级按项目流程执行；业务应用仍需按目标宿主完成设备验收。
