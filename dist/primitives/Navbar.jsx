import { PartStateProvider, controllerPartState } from "./state.jsx";
import { createViewPart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useConfigProvider } from '../configContext.js';
import { scaledLineLength } from '../environmentModel.js';
import { controlGeometry } from '../designTokens.js';
function useNavbarController({ title = '', variant = 'business', onBack, rightLabel, onRight, rightDisabled = false, rightContent, statusBarHeight = 0, leftText = '', rightText, leftArrow, backButtonEffect = 'glass', bordered = false, fixed = false, placeholder = false, zIndex = 10, safeAreaInsetTop, leftDisabled = false, left, right, capsule, className = '', onLeftTap, onRightTap, }) {
    const { t: localeText } = useLocale();
    const standard = variant === 'standard';
    const topInset = (safeAreaInsetTop ?? !standard) && Number.isFinite(statusBarHeight)
        ? Math.max(0, statusBarHeight)
        : 0;
    const { environment } = useConfigProvider();
    const contentHeight = Number.parseFloat(scaledLineLength(controlGeometry.navbarHeight, environment));
    const height = contentHeight + topInset;
    const label = rightText ?? rightLabel;
    const rightNode = right ?? rightContent;
    const handleLeft = () => {
        'background only';
        if (!leftDisabled)
            (onLeftTap ?? onBack)?.();
    };
    const handleRight = () => {
        'background only';
        if (!rightDisabled)
            (onRightTap ?? onRight)?.();
    };
    return {
        fixed,
        placeholder,
        height,
        contentHeight,
        standard,
        bordered,
        className,
        topInset,
        zIndex,
        title,
        capsule,
        leftDisabled,
        handleLeft,
        leftText,
        localeText,
        left,
        leftArrow,
        backButtonEffect,
        rightNode,
        label,
        rightDisabled,
        handleRight,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function NavbarRoot({ render, ...props }) {
    const state = useNavbarController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
function useNavbarCapsuleController({ onBack, onBackHome, disabled = false, className = '', }) {
    const { t: localeText } = useLocale();
    const handleNavbarCapsuleFrameTap = () => {
        'background only';
    };
    const handleNavbarCapsuleButtonTap = () => {
        'background only';
        if (!disabled)
            onBack?.();
    };
    const handleNavbarCapsuleButtonTap2 = () => {
        'background only';
        if (!disabled)
            onBackHome?.();
    };
    return {
        disabled,
        className,
        localeText,
        handleNavbarCapsuleFrameTap,
        handleNavbarCapsuleButtonTap,
        handleNavbarCapsuleButtonTap2,
    };
}
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function NavbarCapsuleRoot({ render, ...props }) {
    const state = useNavbarCapsuleController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const NavbarPlaceholder = createViewPart('NavbarPlaceholder');
export const NavbarFrame = createViewPart('NavbarFrame');
export const NavbarContent = createViewPart('NavbarContent');
export const NavbarTitle = createViewPart('NavbarTitle');
export const NavbarTitleText = createTextPart('NavbarTitleText');
export const NavbarCapsuleSlot = createViewPart('NavbarCapsuleSlot');
export const NavbarAction = createViewPart('NavbarAction');
export const NavbarBackCircle = createViewPart('NavbarBackCircle');
export const NavbarRightButton = createViewPart('NavbarRightButton');
export const NavbarRightButtonLabel = createTextPart('NavbarRightButtonLabel');
export const NavbarCapsuleFrame = createViewPart('NavbarCapsuleFrame');
export const NavbarCapsuleButton = createViewPart('NavbarCapsuleButton');
export const NavbarCapsuleDivider = createViewPart('NavbarCapsuleDivider');
