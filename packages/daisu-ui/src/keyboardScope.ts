import { createContext } from '@lynx-js/react';
import type { KeyboardStore } from './keyboardStore.js';
export const KeyboardContext = createContext<KeyboardStore | undefined>(undefined);
