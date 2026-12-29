import { createContext, runOnBackground, useContext, useMemo } from '@lynx-js/react';
import { PartStateProvider } from "./state.jsx";
import { usePressState } from '../usePressState.js';
const ButtonContext = createContext(undefined);
/** Reads state inside ButtonRoot; it does not change the button's business state. */
export function useButtonState() {
    const state = useContext(ButtonContext);
    if (!state)
        throw new Error('Button parts and useButtonState must be used inside ButtonRoot.');
    return state;
}
function stateClasses(state) {
    return `${state.disabled ? 'ui-disabled' : ''} ${state.loading ? 'ui-loading' : ''} ${state.pressed ? 'ui-active' : ''}`;
}
/** Unstyled interaction root. Supply layout and visuals with your own classes. */
export function ButtonRoot({ disabled = false, loading = false, onTap, tapMode = 'bind', accessibilityLabel, className = '', style, viewProps, children, }) {
    const press = usePressState(!disabled && !loading);
    const state = useMemo(() => ({ disabled, loading, pressed: press.pressed }), [disabled, loading, press.pressed]);
    const tap = () => {
        'background only';
        if (!disabled && !loading)
            onTap?.();
    };
    const platform = disabled || loading
        ? {
            ...viewProps,
            'main-thread:bindtap': undefined,
            'main-thread:bindtouchstart': undefined,
            'main-thread:bindtouchend': undefined,
            'main-thread:bindtouchcancel': undefined,
            'main-thread:bindtouchmove': undefined,
        }
        : viewProps;
    const { 'main-thread:ref': mainThreadRef, 'main-thread:bindtap': mainTap, 'main-thread:bindtouchstart': mainStart, 'main-thread:bindtouchend': mainEnd, 'main-thread:bindtouchcancel': mainCancel, 'main-thread:bindtouchmove': mainMove, ...platformProps } = platform ?? {};
    function handleMainTap(event) {
        'main thread';
        mainTap?.(event);
        runOnBackground(tap)();
    }
    const startPress = press.start, endPress = press.end;
    function handleMainStart(event) {
        'main thread';
        mainStart?.(event);
        runOnBackground(startPress)();
    }
    function handleMainEnd(event) {
        'main thread';
        mainEnd?.(event);
        runOnBackground(endPress)();
    }
    function handleMainCancel(event) {
        'main thread';
        mainCancel?.(event);
        runOnBackground(endPress)();
    }
    function handleMainMove(event) {
        'main thread';
        mainMove?.(event);
        runOnBackground(endPress)();
    }
    // Register exactly one tap listener. A statically authored main-thread
    // attribute can shadow the background tap on native even when its value is
    // undefined, swallowing both the button action and ancestor tap handlers.
    const tapEvents = mainTap
        ? tapMode === 'bind'
            ? { 'main-thread:bindtap': handleMainTap }
            : { 'main-thread:catchtap': handleMainTap }
        : tapMode === 'bind'
            ? { bindtap: tap }
            : { catchtap: tap };
    // Background and main-thread handlers share the native event slot. Even an
    // undefined background attribute can clear its main-thread counterpart.
    const { bindtouchstart, bindtouchend, bindtouchcancel, ...otherPressEvents } = press.events;
    const touchEvents = {
        ...otherPressEvents,
        ...(mainStart ? { 'main-thread:bindtouchstart': handleMainStart } : { bindtouchstart }),
        ...(mainEnd ? { 'main-thread:bindtouchend': handleMainEnd } : { bindtouchend }),
        ...(mainCancel ? { 'main-thread:bindtouchcancel': handleMainCancel } : { bindtouchcancel }),
        ...(mainMove ? { 'main-thread:bindtouchmove': handleMainMove } : { bindtouchmove: press.end }),
    };
    return (<ButtonContext.Provider value={state}>
      <PartStateProvider state={state}>
        <view {...platformProps} main-thread:ref={mainThreadRef} className={`${typeof className === 'function' ? className(state) : className} ${stateClasses(state)}`} style={style} {...tapEvents} {...touchEvents} accessibility-element accessibility-traits="button" accessibility-label={accessibilityLabel}>
          {children}
        </view>
      </PartStateProvider>
    </ButtonContext.Provider>);
}
/** Text part; keeps the label present during loading. */
export function ButtonLabel({ className = '', style, children }) {
    const state = useButtonState();
    return (<text className={`${className} ${stateClasses(state)}`} style={style}>
      {children}
    </text>);
}
/** Icon part; hidden during loading so it cannot overlap the loading indicator. */
export function ButtonIcon({ className = '', style, children }) {
    const state = useButtonState();
    return state.loading ? null : (<view className={`${className} ${stateClasses(state)}`} style={style}>
      {children}
    </view>);
}
/** Loading part; renders only during loading. Supply its indicator and animation. */
export function ButtonLoading({ className = '', style, children }) {
    const state = useButtonState();
    return state.loading ? (<view className={`${className} ${stateClasses(state)}`} style={style}>
      {children}
    </view>) : null;
}
