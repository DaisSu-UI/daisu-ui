import { useCallback, useRef } from '@lynx-js/react';
import { useConfigProvider } from './configContext.js';
import { triggerHapticFeedback } from './haptics.js';
import type { HapticFeedbackOptions, HapticFeedbackProps, HapticFeedbackType } from './haptics.js';

/** Call from background events, never from render or directly from main-thread scripts. */
export function useHapticFeedback(options: HapticFeedbackOptions = {}) {
  const { hapticAdapter, hapticFeedback } = useConfigProvider();
  const enabled = hapticFeedback?.enabled !== false && options.enabled !== false;
  const minInterval = options.minInterval ?? hapticFeedback?.minInterval ?? 80;
  const current = useRef({ hapticAdapter, enabled, minInterval });
  current.current = { hapticAdapter, enabled, minInterval };
  return useCallback((type: HapticFeedbackType = 'selection') => {
    'background only';
    const { hapticAdapter, enabled, minInterval } = current.current;
    return triggerHapticFeedback(hapticAdapter, type, { enabled, minInterval });
  }, []);
}

/** Internal event helper; pending guards also see the latest scope/component opt-out. */
export function useComponentHapticFeedback(props: HapticFeedbackProps, defaultEnabled = false) {
  const trigger = useHapticFeedback({ enabled: props.enableHapticFeedback ?? defaultEnabled });
  const current = useRef({ trigger, type: props.hapticFeedbackType });
  current.current = { trigger, type: props.hapticFeedbackType };
  return useCallback((type?: HapticFeedbackType) => {
    'background only';
    return current.current.trigger(type ?? current.current.type ?? 'selection');
  }, []);
}
