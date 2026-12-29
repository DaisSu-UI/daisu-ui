import type { ToastOptions, ToastProps } from "./Toast.jsx";
export declare function useToast(): {
    props: ToastProps;
    show: (input: string | ToastOptions) => void;
    close: () => void;
    success: (input: string | ToastOptions) => void;
    error: (input: string | ToastOptions) => void;
    alert: (input: string | ToastOptions) => void;
    warning: (input: string | ToastOptions) => void;
    info: (input: string | ToastOptions) => void;
    loading: (input: string | ToastOptions) => void;
};
