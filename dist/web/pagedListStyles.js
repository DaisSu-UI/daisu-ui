/** 注入 Lynx Web 的页面样式隔离层，与其他 injectStyleRules 合并使用。
 * 首次布局归位不平滑滚动；用户拖动/命令刷新之后恢复原生回弹动画。
 * 仅匹配 Daisu 的刷新容器，不改变 FeedList 或其他滚动区域。
 */
export const pagedListWebStyleRules = [
    'x-refresh-view.ui-paged-list-refresh::part(container) { scroll-behavior: auto; }',
    'x-refresh-view.ui-paged-list-refresh.ui-paged-list-refresh-interacted::part(container) { scroll-behavior: smooth; }',
];
