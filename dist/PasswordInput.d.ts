import type { CSSProperties, CommonEvent } from '@lynx-js/types';
export type PasswordInputProps = {
    value?: string;
    mask?: boolean;
    info?: string;
    errorInfo?: string;
    gutter?: number | string;
    length?: number;
    focused?: boolean;
    disabled?: boolean;
    onFocus?: (event: CommonEvent) => void;
    className?: string;
    style?: CSSProperties;
};
/** Display only: pair with a controlled Keyboard to handle input. */
export declare function PasswordInput(props: PasswordInputProps): import("@lynx-js/react").JSX.Element;
