import { Presence } from "./primitives/Presence.jsx";
/** Visual presets over the full-Motion Presence lifecycle. Custom motion uses initial/enter/exit. */
export function transitionTargets(name) {
    const names = typeof name === 'string' ? [name] : name;
    const transforms = [], resting = [];
    let fade = false;
    for (const item of names) {
        if (item.startsWith('fade') || item.startsWith('zoom'))
            fade = true;
        const side = item.slice(item.lastIndexOf('-') + 1);
        if (side === 'up' || side === 'down') {
            transforms.push(`translateY(${side === 'up' ? '' : '-'}100%)`);
            resting.push('translateY(0%)');
        }
        else if (side === 'left' || side === 'right') {
            transforms.push(`translateX(${side === 'left' ? '-100%' : '100%'})`);
            resting.push('translateX(0%)');
        }
        else if (item === 'zoom-in' || item === 'zoom-out') {
            transforms.push(`scale(${item === 'zoom-in' ? '.8' : '1.2'})`);
            resting.push('scale(1)');
        }
    }
    const hidden = {
        ...(fade ? { opacity: 0 } : {}),
        ...(transforms.length ? { transform: transforms.join(' ') } : {}),
    };
    const shown = {
        ...(fade ? { opacity: 1 } : {}),
        ...(resting.length ? { transform: resting.join(' ') } : {}),
    };
    return { initial: hidden, enter: shown, exit: hidden };
}
export function Transition({ name = 'fade', className = '', style, initial, enter, exit, ...props }) {
    const targets = transitionTargets(name), names = typeof name === 'string' ? [name] : name;
    return (<Presence {...props} initial={initial ?? targets.initial} enter={enter ?? targets.enter} exit={exit ?? targets.exit} className={(phase) => `ui-transition ${names.map((item) => `ui-transition-${item}-${phase}`).join(' ')} ${className}`} style={{ display: 'flex', ...style }}/>);
}
