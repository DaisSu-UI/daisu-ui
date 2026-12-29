import type { HapticFeedbackProps } from './haptics.js';
import type { ReactNode } from '@lynx-js/react';
import type { CSSProperties } from '@lynx-js/types';
import type { PopupProps } from "./Popup.jsx";
import type { IconName } from './icons/paths.js';
export type ActionSheetAction = {
    name?: string;
    description?: string;
    color?: string;
    disabled?: boolean;
    loading?: boolean;
};
export type ActionSheetPanel = {
    icon?: IconName | ReactNode;
    image?: string;
    title: string;
    color?: string;
    disabled?: boolean;
};
export type ActionSheetSelection = {
    item: ActionSheetAction;
    index: number;
} | {
    item: ActionSheetPanel;
    index: number;
} | {
    item: ActionSheetPanel;
    rowIndex: number;
    colIndex: number;
};
export type ActionSheetProps = HapticFeedbackProps & Pick<PopupProps, 'show' | 'onChange' | 'closeOnClickModal' | 'backdropBlur' | 'onClickModal' | 'duration' | 'zIndex' | 'lazyRender' | 'safeAreaInsetBottom' | 'safeAreaBottom' | 'rootPortal' | 'effect' | 'glass' | 'closeButtonEffect' | 'closeButtonGlass' | 'closeIconColor' | 'onEnter' | 'onAfterEnter' | 'onLeave' | 'onAfterLeave'> & {
    actions?: readonly ActionSheetAction[];
    panels?: readonly ActionSheetPanel[] | readonly (readonly ActionSheetPanel[])[];
    title?: string;
    cancelText?: string;
    closeOnClickAction?: boolean;
    onClose?: () => void;
    onCancel?: () => void;
    onSelect?: (selection: ActionSheetSelection) => void;
    children?: ReactNode;
    renderClose?: (close: () => void) => ReactNode;
    titleClassName?: string;
    className?: string;
    style?: CSSProperties;
};
export declare function ActionSheet(props: ActionSheetProps): import("@lynx-js/react").JSX.Element;
