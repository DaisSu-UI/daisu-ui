import type { ReactNode } from '@lynx-js/react';
import {
  RootPortalHostRoot,
  RootPortalRoot,
  PortalTargetPart,
  PortalScope,
} from './primitives/RootPortal.js';
export { useHasRootPortal } from './primitives/RootPortal.js';
export type RootPortalHostProps = { children?: ReactNode };
export type RootPortalProps = { children?: ReactNode };
/** Place once inside the page root, above transformed/clipped containers. */
export function RootPortalHost(props: RootPortalHostProps) {
  return (
    <RootPortalHostRoot
      {...props}
      render={({ children, attach }) => (
        <>
          {children}
          <PortalTargetPart
            className="ui-root-portal-target"
            style={{
              position: 'absolute',
              top: '0px',
              left: '0px',
              width: '0px',
              height: '0px',
              overflow: 'visible',
            }}
            flatten={false}
            ref={attach}
          />
        </>
      )}
    />
  );
}
/** Native portal preserving the source theme and scoped configuration. */
export function RootPortal(props: RootPortalProps) {
  return (
    <RootPortalRoot
      {...props}
      render={({ config, children }) =>
        config ? (
          <PortalScope className={`ui-config-portal theme-${config.theme}`} style={config.tokens}>
            {children}
          </PortalScope>
        ) : (
          children
        )
      }
    />
  );
}
