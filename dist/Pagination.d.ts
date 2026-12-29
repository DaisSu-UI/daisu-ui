import type { ReactNode } from '@lynx-js/react';
export type PaginationRenderState = {
    value: number;
    totalPage: number;
    total?: number;
    pageSize: number;
    prev: () => void;
    next: () => void;
};
export type PaginationProps = {
    value?: number;
    defaultValue?: number;
    onChange?: (value: number) => void;
    total?: number;
    totalPage?: number;
    pageSize?: number;
    prevText?: string;
    nextText?: string;
    showIcon?: boolean;
    showMessage?: boolean;
    hideIfOnePage?: boolean;
    buttonVariant?: 'text' | 'plain' | 'dashed' | 'base';
    renderPrev?: (state: PaginationRenderState) => ReactNode;
    renderNext?: (state: PaginationRenderState) => ReactNode;
    renderSize?: (state: PaginationRenderState) => ReactNode;
    renderMessage?: (state: PaginationRenderState) => ReactNode;
    className?: string;
};
export declare function Pagination(props: PaginationProps): import("@lynx-js/react").JSX.Element;
