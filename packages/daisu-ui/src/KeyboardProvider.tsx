import type { ReactNode } from '@lynx-js/react';
import { KeyboardProviderRoot } from './primitives/KeyboardAvoidance.js';
export type KeyboardProviderProps = { children?: ReactNode };
/** Share keyboard state between page fields, scroll viewports, overlays and host lifecycle hooks. */
export function KeyboardProvider(props: KeyboardProviderProps) { return <KeyboardProviderRoot {...props} />; }
