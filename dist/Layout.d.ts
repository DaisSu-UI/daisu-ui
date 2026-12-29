import type { ReactNode } from '@lynx-js/react';
declare const justifyValues: {
    readonly start: "flex-start";
    readonly center: "center";
    readonly end: "flex-end";
    readonly 'space-between': "space-between";
    readonly 'space-around': "space-around";
    readonly 'space-evenly': "space-evenly";
};
declare const alignValues: {
    readonly top: "flex-start";
    readonly middle: "center";
    readonly bottom: "flex-end";
};
export type RowProps = {
    gutter?: number;
    justify?: keyof typeof justifyValues;
    align?: keyof typeof alignValues;
    className?: string;
    children?: ReactNode;
};
export type ColProps = {
    span?: number;
    offset?: number;
    className?: string;
    children?: ReactNode;
};
/** A 24-column layout. Each nested Row owns its gutter independently. */
export declare function Row(props: RowProps): import("@lynx-js/react").JSX.Element;
export declare function Col(props: ColProps): import("@lynx-js/react").JSX.Element;
export {};
