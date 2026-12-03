import type { CSSProperties } from '@lynx-js/types';
import type { ComponentProps } from '@lynx-js/react';
import { ConfigProvider } from './ConfigProvider.js';
import { KeyboardScrollViewRoot, KeyboardScrollViewport, KeyboardScrollSpace, KeyboardScrollCovered } from './primitives/KeyboardAvoidance.js';
export type KeyboardScrollViewProps = Omit<ComponentProps<'scroll-view'>, 'style'> & {
  style?: CSSProperties;
  /** content adds scroll space; overlay preserves the frame and lets the keyboard cover siblings. */
  mode?: 'content' | 'overlay';
  /** Fill available space in a flex column. Disable for a content-sized sheet. */
  flexible?: boolean;
};
/** Input, Textarea, InputNumber and Search inherit keyboard avoidance without field-level options. */
export function KeyboardScrollView(props: KeyboardScrollViewProps) {
  return <KeyboardScrollViewRoot {...props} render={({ avoidance, inset, overlay, frameStyle, scrollProps }) => (
    <ConfigProvider keyboardAvoidance={avoidance} className="ui-keyboard-viewport" style={frameStyle}>
      <KeyboardScrollViewport scroll-orientation="vertical" {...scrollProps} style={{ zIndex: 0, ...scrollProps.style }}>
        {scrollProps.children}
        <KeyboardScrollSpace className="ui-keyboard-space" style={{ height: `${inset}px`, flexShrink: 0 }} />
      </KeyboardScrollViewport>
      {overlay ? <KeyboardScrollCovered className="ui-keyboard-covered" style={{ height: `${overlay.covered}px`, flexShrink: 0 }} /> : null}
    </ConfigProvider>
  )} />;
}
