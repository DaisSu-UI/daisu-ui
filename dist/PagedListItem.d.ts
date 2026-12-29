import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
export type PagedListItemExposure = {
    itemKey: string;
    index?: number;
};
type ExposureContext = {
    scene: string;
    onAppear?: (item: PagedListItemExposure) => void;
    onDisappear?: (item: PagedListItemExposure) => void;
};
export declare const PagedListItemContext: import("react").Context<ExposureContext>;
export type PagedListItemProps = {
    itemKey: string;
    id?: string;
    index?: number;
    estimatedSize?: number;
    fullSpan?: boolean;
    sticky?: 'top' | 'bottom';
    recyclable?: boolean;
    onAppear?: (item: PagedListItemExposure) => void;
    onDisappear?: (item: PagedListItemExposure) => void;
    className?: string;
    style?: CSSProperties;
    children: ReactNode;
};
/** 可选的列表项辅助组件；原生 list-item 仍可直接使用。 */
export declare function PagedListItem(props: PagedListItemProps): import("@lynx-js/react").JSX.Element;
export {};
