import { createContext, useContext } from '@lynx-js/react';
export const PagedListItemContext = createContext({ scene: 'paged-list' });
/** 可选的列表项辅助组件；原生 list-item 仍可直接使用。 */
export function PagedListItem(props) {
    const context = useContext(PagedListItemContext);
    const info = { itemKey: props.itemKey, index: props.index };
    return <list-item id={props.id} item-key={props.itemKey} estimated-main-axis-size-px={props.estimatedSize} full-span={props.fullSpan} sticky-top={props.sticky === 'top'} sticky-bottom={props.sticky === 'bottom'} flatten={props.sticky ? false : undefined} recyclable={props.recyclable} className={props.className} style={props.style}>
    <view exposure-scene={context.scene} exposure-id={props.itemKey} binduiappear={() => {
        'background only';
        context.onAppear?.(info);
        props.onAppear?.(info);
    }} binduidisappear={() => {
        'background only';
        context.onDisappear?.(info);
        props.onDisappear?.(info);
    }}>
      {props.children}
    </view>
  </list-item>;
}
