import { createContext, createPortal, useCallback, useContext, useState } from '@lynx-js/react';
import { ConfigContext } from '../configContext.js';
import { PopupStackProvider } from "../popupLayer.jsx";
import { createViewPart } from "./parts.jsx";
const PortalTarget = createContext(undefined);
export function useHasRootPortal() {
    return useContext(PortalTarget) !== undefined;
}
/** Render children and exactly one PortalTargetPart with ref={attach} at the page root. */
export function RootPortalHostRoot({ children, render }) {
    const [target, setTarget] = useState(null);
    const attach = useCallback((node) => {
        'background only';
        setTarget(node);
    }, []);
    return (<PopupStackProvider>
      <PortalTarget.Provider value={target}>{render({ children, attach })}</PortalTarget.Provider>
    </PopupStackProvider>);
}
/** Native portal and scoped configuration; structure/appearance belongs to render. */
export function RootPortalRoot({ children, render }) {
    const target = useContext(PortalTarget), config = useContext(ConfigContext);
    if (target === undefined)
        throw new Error('RootPortal requires a RootPortalHost at the page root.');
    return target
        ? createPortal(<ConfigContext.Provider value={config}>
          {render({ config, children })}
        </ConfigContext.Provider>, target)
        : null;
}
export const PortalTargetPart = createViewPart('PortalTargetPart');
export const PortalScope = createViewPart('PortalScope');
