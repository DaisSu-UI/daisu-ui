import type { CSSProperties } from '@lynx-js/types';
export type SortButtonValue = -1 | 0 | 1;
export type SortButtonProps = {
    value?: SortButtonValue;
    defaultValue?: SortButtonValue;
    title?: string;
    allowReset?: boolean;
    descFirst?: boolean;
    line?: boolean;
    onChange?: (event: {
        value: SortButtonValue;
    }) => void;
    className?: string;
    style?: CSSProperties;
};
export declare function SortButton(props: SortButtonProps): import("@lynx-js/react").JSX.Element;
