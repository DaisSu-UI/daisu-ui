import { createContext, useContext } from '@lynx-js/react';
import { zhCN } from './locale.js';
import { defaultUiEnvironment } from './environmentModel.js';
const motionDurationDefaults = {
    transition: 300,
    popup: 300,
    overlay: 300,
    datetimePicker: 300,
    calendar: 200,
    actionSheet: 200,
    dialog: 200,
    popover: 200,
    tooltip: 200,
    keyboard: 300,
    imagePreview: 300,
    videoPreview: 300,
    toast: 200,
    notify: 300,
    collapse: 300,
};
export const ConfigContext = createContext(undefined);
const defaults = {
    environment: defaultUiEnvironment,
    locale: zhCN,
    theme: 'light',
    themeVars: {},
    button: {},
    tag: {},
    tokens: {},
    motion: { enabled: true, reducedMotion: false },
};
/** Reads the nearest scoped configuration; updates are driven by Provider props. */
export function useConfigProvider() {
    return useContext(ConfigContext) ?? defaults;
}
export function resolveMotionDuration(motion, component) {
    return motion.durations?.[component] ?? motionDurationDefaults[component];
}
export function useMotionDuration(component) {
    return resolveMotionDuration(useConfigProvider().motion, component);
}
const aliases = {
    buttonPrimaryBg: 'button-primary-bg',
    buttonPrimaryColor: 'button-primary-color',
    buttonHeight: 'button-height',
    buttonRadius: 'button-radius',
    buttonFontSize: 'button-font-size',
    cellTitleColor: 'cell-title-color',
};
const semantics = new Set([
    'brand',
    'primary',
    'onPrimary',
    'success',
    'onSuccess',
    'warning',
    'onWarning',
    'alert',
    'onAlert',
    'danger',
    'onDanger',
    'info',
    'onInfo',
    'canvas',
    'canvasAmbient',
    'surface',
    'surfaceRaised',
    'surfaceMuted',
    'surfaceVeil',
    'surfaceFilm',
    'text',
    'textRegular',
    'textMuted',
    'textPlaceholder',
    'textFaint',
    'line',
    'lineStrong',
    'rule',
    'primaryPressed',
    'primarySoft',
    'primarySoftPressed',
    'backdropSubtle',
    'backdrop',
    'backdropHeavy',
]);
export function configThemeVars(input) {
    const output = {};
    for (const [name, value] of Object.entries(input ?? {})) {
        if (value === undefined || (typeof value === 'number' && !Number.isFinite(value)))
            continue;
        const key = name.startsWith('--cso-ui-')
            ? name
            : aliases[name]
                ? `--cso-ui-${aliases[name]}`
                : semantics.has(name)
                    ? `--cso-ui-${name.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`)}`
                    : undefined;
        if (!key)
            continue;
        output[key] =
            typeof value === 'number' && ['buttonHeight', 'buttonRadius', 'buttonFontSize'].includes(name)
                ? `${value}px`
                : String(value);
    }
    if (output['--cso-ui-brand'] !== undefined)
        output['--cso-ui-primary'] = 'var(--cso-ui-brand)';
    else if (output['--cso-ui-primary'] && !output['--cso-ui-primary'].startsWith('var('))
        output['--cso-ui-brand'] = output['--cso-ui-primary'];
    return output;
}
