/** The existing overlay owns hit testing and visibility. */
export function BackdropBlur({ radius = 0 }) {
    if (!Number.isFinite(radius) || radius <= 0)
        return null;
    const platform = typeof SystemInfo === 'undefined' ? '' : String(SystemInfo.platform).toLowerCase();
    const props = {
        className: 'ui-overlay-blur',
        'blur-radius': radius + 'px',
        'accessibility-element': false,
        'user-interaction-enabled': false,
        'native-interaction-enabled': false,
    };
    return platform === 'web' || platform === 'web-ssr'
        ? <daisu-backdrop-blur {...props}/>
        : <blur-view {...props}/>;
}
