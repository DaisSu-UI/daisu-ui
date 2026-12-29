import type { NotifyOptions, NotifyProps } from "./Notify.jsx";
/** Each caller owns its notification and defaults; there is no global selector registry. */
export declare function useNotify(initialOptions?: NotifyOptions): {
    props: NotifyProps;
    showNotify: (input: string | number | NotifyOptions) => void;
    closeNotify: () => void;
    setNotifyDefaultOptions: (input: NotifyOptions) => void;
    resetNotifyDefaultOptions: () => void;
};
