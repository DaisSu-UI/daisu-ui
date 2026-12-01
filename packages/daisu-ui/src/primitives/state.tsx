import { createContext, useContext, useMemo } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

export type PartState = {
  disabled?: boolean;
  loading?: boolean;
  pressed?: boolean;
  checked?: boolean;
  open?: boolean;
  leaving?: boolean;
  invalid?: boolean;
  readonly?: boolean;
};
const PartContext = createContext<PartState>({});
export function PartStateProvider({ state, children }: { state: PartState; children?: ReactNode }) {
  const value = useMemo(
    () => ({ ...state }),
    [
      state.disabled,
      state.loading,
      state.pressed,
      state.checked,
      state.open,
      state.leaving,
      state.invalid,
      state.readonly,
    ],
  );
  return <PartContext.Provider value={value}>{children}</PartContext.Provider>;
}
export function usePartClass(className = '', state?: PartState): string {
  const inherited = useContext(PartContext),
    value = { ...inherited, ...state };
  return [
    className,
    value.disabled ? 'ui-disabled' : '',
    value.loading ? 'ui-loading' : '',
    value.pressed ? 'ui-active' : '',
    value.checked ? 'ui-checked' : '',
    value.open ? 'ui-open' : '',
    value.leaving ? 'ui-leaving' : '',
    value.invalid ? 'ui-invalid' : '',
    value.readonly ? 'ui-readonly' : '',
  ]
    .filter(Boolean)
    .join(' ');
}
/** Only actual boolean flags become variants; numeric indexes are never press state. */
export function controllerPartState(value: object): PartState {
  const state = value as Record<string, unknown>;
  const press = state.press as { pressed?: boolean } | undefined;
  return {
    disabled: typeof state.disabled === 'boolean' ? state.disabled : undefined,
    loading:
      typeof state.loading === 'boolean'
        ? state.loading
        : typeof state.pending === 'boolean'
          ? state.pending
          : typeof state.busy === 'boolean'
            ? state.busy
            : undefined,
    pressed: typeof state.pressed === 'boolean' ? state.pressed : press?.pressed,
    checked: typeof state.checked === 'boolean' ? state.checked : undefined,
    open: typeof state.show === 'boolean' ? state.show : undefined,
    invalid:
      typeof state.invalid === 'boolean'
        ? state.invalid
        : typeof state.error === 'boolean'
          ? state.error
          : typeof state.error === 'string'
            ? !!state.error
            : undefined,
    readonly: typeof state.readonly === 'boolean' ? state.readonly : undefined,
  };
}
