import type { DialogOptions, DialogProps, DialogResult } from "./Dialog.jsx";
export declare function useDialog(): {
    props: DialogProps;
    show: (input: string | DialogOptions) => Promise<DialogResult>;
    alert: (input: string | DialogOptions) => Promise<DialogResult>;
    confirm: (input: string | DialogOptions) => Promise<DialogResult>;
    prompt: (input: string | DialogOptions) => Promise<DialogResult>;
    close: () => void;
};
