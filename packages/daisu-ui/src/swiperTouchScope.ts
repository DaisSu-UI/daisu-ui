import { createContext } from '@lynx-js/react';

/** Internal: a containing gesture controller owns axis arbitration and must keep
 * the surrounding iOS/Flutter touch sequence alive. Ordinary Swipers are unchanged. */
export const SwiperTouchScope = createContext(false);
