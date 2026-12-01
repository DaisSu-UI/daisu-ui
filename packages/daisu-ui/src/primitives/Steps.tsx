import { PartStateProvider, controllerPartState } from './state.js';
import { createViewPart, createTextPart } from './parts.js';

import { Children } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';

import type { StepsProps } from '../Steps.js';
function useStepsController({
  active = 0,
  vertical = false,
  dot = false,
  space,
  alignCenter = false,
  children,
  className = '',
  style,
}: StepsProps) {
  const items = (Children.toArray(children) as unknown as ReactNode[]).filter(
    (item) => item !== null && item !== undefined && typeof item !== 'boolean',
  );

  return {
    vertical,
    className,
    style,
    items: items.map((item, index) => (
      <StepContext.Provider
        key={
          typeof item === 'object' &&
          item !== null &&
          'key' in item &&
          item.key !== null &&
          item.key !== undefined
            ? String(item.key)
            : index
        }
        value={{ index, count: items.length, active, vertical, dot, space, alignCenter }}
      >
        {item}
      </StepContext.Provider>
    )),
    active,
    dot,
    space,
    alignCenter,
  } as const;
}
export type StepsRootState = NonNullable<ReturnType<typeof useStepsController>>;
export type StepsRootProps = StepsProps & { render: (state: StepsRootState) => ReactNode };
/** Headless controller. Render receives state/handlers; it supplies all structure and visuals. */
export function StepsRoot({ render, ...props }: StepsRootProps) {
  const state = useStepsController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}

export const StepsFrame = createViewPart('StepsFrame');
export const StepFrame = createViewPart('StepFrame');
export const StepHeader = createViewPart('StepHeader');
export const StepLine = createViewPart('StepLine');
export const StepIndicator = createViewPart('StepIndicator');
export const StepDot = createViewPart('StepDot');
export const StepCircle = createViewPart('StepCircle');
export const StepNumber = createTextPart('StepNumber');
export const StepContent = createViewPart('StepContent');

import { useLocale } from '../useLocale.js';
import { createContext, useContext } from '@lynx-js/react';

import { useConfigProvider } from '../configContext.js';

export const StepContext = createContext<
  | {
      index: number;
      count: number;
      active: number;
      vertical: boolean;
      dot: boolean;
      space?: number | string;
      alignCenter: boolean;
    }
  | undefined
>(undefined);
import type { StepProps } from '../Steps.js';
function useStepController({ title, description, icon, status, className = '', style }: StepProps) {
  const { t: localeText } = useLocale();
  const group = useContext(StepContext),
    config = useConfigProvider(),
    index = group?.index ?? 0,
    vertical = group?.vertical ?? false,
    dot = group?.dot ?? false;
  const state =
    status ??
    (index < (group?.active ?? 0)
      ? 'finished'
      : index === (group?.active ?? 0)
        ? 'process'
        : 'wait');
  const primary =
    config.tokens['--cso-ui-primary'] ?? (config.theme === 'dark' ? '#4d80f0' : '#1c64fd');
  const danger = config.tokens['--cso-ui-danger'] ?? '#f14646';
  const glyphColor =
    state === 'error' ? danger : state === 'wait' ? 'var(--cso-ui-text-muted)' : primary;
  const spacing = group?.space,
    dimension =
      typeof spacing === 'number'
        ? `${Math.max(0, Number.isFinite(spacing) ? spacing : 0)}px`
        : spacing;
  return {
    state,
    vertical,
    dot,
    group,
    className,
    dimension,
    style,
    index,
    title,
    localeText,
    icon,
    glyphColor,
    primary,
    description,
  } as const;
}
export type StepRootState = NonNullable<ReturnType<typeof useStepController>>;
export type StepRootProps = StepProps & { render: (state: StepRootState) => ReactNode };
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function StepRoot({ render, ...props }: StepRootProps) {
  const state = useStepController(props);
  return state == null ? null : (
    <PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>
  );
}
