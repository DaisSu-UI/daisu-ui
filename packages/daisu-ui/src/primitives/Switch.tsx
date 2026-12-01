import { createContext, useContext, useEffect, useRef, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { PartStyle } from './parts.js';
import { PartStateProvider } from './state.js';
import { usePressState } from '../usePressState.js';
import type { ButtonRootViewProps } from './Button.js';

export type SwitchValue = boolean | string | number;
export type SwitchState = {
  checked: boolean;
  disabled: boolean;
  loading: boolean;
  pending: boolean;
  pressed: boolean;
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
  viewProps?: ButtonRootViewProps;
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
  return (
    <SwitchContext.Provider value={state}>
      <PartStateProvider state={{ ...state, loading: loading || pending }}>
        <view
          {...viewProps}
          className={`${typeof className === 'function' ? className(state) : className} ${states(state)}`}
          style={style}
          {...press.events}
          bindtouchmove={press.end}
          bindtap={() => {
            'background only';
            void toggle();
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
export function SwitchThumb({ className = '', style, children }: SwitchPartProps) {
  const state = useSwitchState();
  return (
    <view className={`${className} ${states(state)}`} style={style}>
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
