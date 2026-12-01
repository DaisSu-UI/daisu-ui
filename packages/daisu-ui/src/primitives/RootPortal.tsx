import { createContext, createPortal, useCallback, useContext, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { NodesRef } from '@lynx-js/types';
import { ConfigContext } from '../configContext.js';
import type { ConfigProviderValue } from '../configContext.js';
import { PopupStackProvider } from '../popupLayer.js';
import { createViewPart } from './parts.js';
const PortalTarget = createContext<NodesRef | null | undefined>(undefined);
export function useHasRootPortal() {
  return useContext(PortalTarget) !== undefined;
}
export type RootPortalHostRootProps = {
  children?: ReactNode;
  render: (state: { children?: ReactNode; attach: (node: NodesRef | null) => void }) => ReactNode;
};
/** Render children and exactly one PortalTargetPart with ref={attach} at the page root. */
export function RootPortalHostRoot({ children, render }: RootPortalHostRootProps) {
  const [target, setTarget] = useState<NodesRef | null>(null);
  const attach = useCallback((node: NodesRef | null) => {
    'background only';
    setTarget(node);
  }, []);
  return (
    <PopupStackProvider>
      <PortalTarget.Provider value={target}>{render({ children, attach })}</PortalTarget.Provider>
    </PopupStackProvider>
  );
}
export type RootPortalRootProps = {
  children?: ReactNode;
  render: (state: { config: ConfigProviderValue | undefined; children?: ReactNode }) => ReactNode;
};
/** Native portal and scoped configuration; structure/appearance belongs to render. */
export function RootPortalRoot({ children, render }: RootPortalRootProps) {
  const target = useContext(PortalTarget),
    config = useContext(ConfigContext);
  if (target === undefined)
    throw new Error('RootPortal requires a RootPortalHost at the page root.');
  return target
    ? createPortal(
        <ConfigContext.Provider value={config}>
          {render({ config, children })}
        </ConfigContext.Provider>,
        target,
      )
    : null;
}
export const PortalTargetPart = createViewPart('PortalTargetPart');
export const PortalScope = createViewPart('PortalScope');
