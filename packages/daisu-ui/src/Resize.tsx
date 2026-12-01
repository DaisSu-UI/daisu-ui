import { ResizeFrame, ResizeContainer } from './primitives/Resize.js';
import { ResizeRoot } from './primitives/Resize.js';

import type { ReactNode } from '@lynx-js/react';

export type ResizeRect = {
  width: number;
  height: number;
  top: number;
  right: number;
  bottom: number;
  left: number;
};
export type ResizeProps = {
  children?: ReactNode;
  className?: string;
  containerClassName?: string;
  onResize?: (rect: ResizeRect) => void;
};

/** Reports initial geometry and subsequent size changes using native layout events. */
export function Resize(props: ResizeProps) {
  return (
    <ResizeRoot
      {...props}
      render={({ className, containerClassName, handleLayout, children }) => (
        <ResizeFrame className={`ui-resize ${className}`}>
          <ResizeContainer
            className={`ui-resize-container ${containerClassName}`}
            flatten={false}
            bindlayoutchange={handleLayout}
          >
            {children}
          </ResizeContainer>
        </ResizeFrame>
      )}
    />
  );
}
