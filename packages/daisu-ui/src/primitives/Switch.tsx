import { createContext, useContext, useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { PartStyle, ViewPartProps } from './parts.js';
import { PartStateProvider } from './state.js';
import { usePressState } from '../usePressState.js';
import { useHorizontalDrag } from '../useHorizontalDrag.js';
import type { ButtonRootViewProps } from './Button.js';

export type SwitchValue = boolean | string | number;
export type SwitchState = {
  checked: boolean;
  disabled: boolean;
  loading: boolean;
  pending: boolean;
  pressed: boolean;
  dragOffset?: number;
  value: SwitchValue;
  toggle: () => Promise<void>;
};
export type SwitchRootProps = {
  value?: SwitchValue;
  defaultValue?: SwitchValue;
  activeValue?: SwitchValue;
  inactiveValue?: SwitchValue;
  disabled?: boolean;
  loading?: boolean;
  beforeChange?: (value: SwitchValue) => boolean | Promise<boolean>;
  onChange?: (event: { value: SwitchValue }) => void;
  accessibilityLabel?: string;
  className?: string | ((state: Readonly<SwitchState>) => string);
  style?: PartStyle;
  /** Distance between the two thumb positions, in px. A positive distance enables dragging. */
  thumbTravel?: number;
  viewProps?: ButtonRootViewProps & Pick<ViewPartProps, 'bindlayoutchange'>;
  children?: ReactNode;
};
export type SwitchPartProps = { className?: string; style?: PartStyle; children?: ReactNode };
const SwitchContext = createContext<SwitchState | undefined>(undefined);
export function useSwitchState(): Readonly<SwitchState> {
  const state = useContext(SwitchContext);
  if (!state) throw new Error('Switch parts and useSwitchState must be used inside SwitchRoot.');
  return state;
}
function states(state: Readonly<SwitchState>) {
  return `${state.checked ? 'ui-checked' : ''} ${state.disabled ? 'ui-disabled' : ''} ${state.loading || state.pending ? 'ui-loading' : ''} ${state.pressed ? 'ui-active' : ''}`;
}

/** Unstyled value/guard controller. Track, thumb and label remain composable parts. */
export function SwitchRoot({
  value,
  defaultValue = false,
  activeValue = true,
  inactiveValue = false,
  disabled = false,
  loading = false,
  beforeChange,
  onChange,
  accessibilityLabel,
  className = '',
  style,
  thumbTravel = 0,
  viewProps,
  children,
}: SwitchRootProps) {
  const [inner, setInner] = useState(defaultValue),
    [pending, setPending] = useState(false);
  const request = useRef(0),
    busy = useRef(false),
    latest = useRef({ beforeChange, onChange });
  latest.current = { beforeChange, onChange };
  const current = value === undefined ? inner : value,
    checked = current === activeValue;
  useEffect(() => {
    // Hydration may replay a tap before the first passive effect. Preserve
    // that request; dependency changes and unmount invalidate it in cleanup.
    if (!busy.current) setPending(false);
    return () => {
      request.current++;
      busy.current = false;
    };
  }, [value, activeValue, inactiveValue, disabled, loading]);
  const press = usePressState(!disabled && !loading && !pending);
  const toggle = async () => {
    'background only';
    if (disabled || loading || busy.current) return;
    const next = checked ? inactiveValue : activeValue,
      token = ++request.current;
    busy.current = true;
    try {
      const decision = latest.current.beforeChange?.(next) ?? true;
      if (typeof decision !== 'boolean') setPending(true);
      const accepted = typeof decision === 'boolean' ? decision : await decision;
      if (!accepted || request.current !== token) return;
      if (value === undefined) setInner(next);
      latest.current.onChange?.({ value: next });
    } catch {
      /* Rejected guards cancel the change. */
    } finally {
      if (request.current === token) {
        busy.current = false;
        setPending(false);
      }
    }
  };
  const state = {
    checked,
    disabled,
    loading,
    pending,
    pressed: press.pressed,
    value: current,
    toggle,
  };
  const drag = useHorizontalDrag(
    thumbTravel > 0 && !disabled && !loading && !pending,
    checked ? -thumbTravel : 0,
    checked ? 0 : thumbTravel,
    offset => {
      'background only';
      if (Math.abs(offset) >= thumbTravel / 2) void toggle();
    },
  );
  const dragEvents = thumbTravel > 0 ? drag.gestures : undefined;
  return (
    <SwitchContext.Provider value={{ ...state, dragOffset: drag.offset }}>
      <PartStateProvider state={{ ...state, loading: loading || pending }}>
        <view
          {...viewProps}
          flatten={thumbTravel > 0 ? false : viewProps?.flatten}
          className={`${typeof className === 'function' ? className(state) : className} ${states(state)}`}
          style={style}
          {...press.events}
          bindmousedown={dragEvents?.bindmousedown ?? press.events.bindmousedown}
          bindmousemove={dragEvents?.bindmousemove}
          bindmouseup={dragEvents ? event => {
            'background only';
            dragEvents.bindmouseup?.(event);
            press.end();
          } : press.events.bindmouseup}
          global-bindmousemove={dragEvents?.['global-bindmousemove']}
          global-bindmouseup={dragEvents?.['global-bindmouseup'] ?? press.events['global-bindmouseup']}
          bindtouchstart={dragEvents ? event => {
            'background only';
            press.start();
            dragEvents.bindtouchstart?.(event);
          } : press.events.bindtouchstart}
          bindtouchmove={dragEvents?.bindtouchmove ?? press.end}
          bindtouchend={dragEvents ? event => {
            'background only';
            dragEvents.bindtouchend?.(event);
            press.end();
          } : press.events.bindtouchend}
          bindtouchcancel={dragEvents ? event => {
            'background only';
            dragEvents.bindtouchcancel?.(event);
            press.end();
          } : press.events.bindtouchcancel}
          bindmouseleave={dragEvents ? event => {
            'background only';
            dragEvents.bindmouseleave?.(event);
            press.end();
          } : press.events.bindmouseleave}
          bindtap={() => {
            'background only';
            if (!drag.ignoreTap()) void toggle();
          }}
          accessibility-element
          accessibility-traits="button"
          accessibility-label={accessibilityLabel}
          accessibility-value={String(checked)}
        >
          {children}
        </view>
      </PartStateProvider>
    </SwitchContext.Provider>
  );
}

export function SwitchTrack({ className = '', style, children }: SwitchPartProps) {
  const state = useSwitchState();
  return (
    <view className={`${className} ${states(state)}`} style={style}>
      {children}
    </view>
  );
}
export function SwitchThumb({
  className = '',
  style,
  children,
  ...viewProps
}: SwitchPartProps & Pick<ViewPartProps, 'bindlayoutchange'>) {
  const state = useSwitchState();
  return (
    <view {...viewProps} className={`${className} ${states(state)}`} style={style}>
      {children}
    </view>
  );
}
export function SwitchLabel({ className = '', style, children }: SwitchPartProps) {
  const state = useSwitchState();
  return (
    <view className={`${className} ${states(state)}`} style={style}>
      {children}
    </view>
  );
}
