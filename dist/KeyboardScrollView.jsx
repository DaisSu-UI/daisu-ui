import { ConfigProvider } from "./ConfigProvider.jsx";
import { KeyboardScrollViewRoot, KeyboardScrollViewport, KeyboardScrollSpace, KeyboardScrollCovered } from "./primitives/KeyboardAvoidance.jsx";
/** Input, Textarea, InputNumber and Search inherit keyboard avoidance without field-level options. */
export function KeyboardScrollView(props) {
    return <KeyboardScrollViewRoot {...props} render={({ avoidance, inset, overlay, frameStyle, scrollProps }) => (<ConfigProvider keyboardAvoidance={avoidance} className="ui-keyboard-viewport" style={frameStyle}>
      <KeyboardScrollViewport scroll-orientation="vertical" {...scrollProps} style={{ zIndex: 0, ...scrollProps.style }}>
        {scrollProps.children}
        <KeyboardScrollSpace className="ui-keyboard-space" style={{ height: `${inset}px`, flexShrink: 0 }}/>
      </KeyboardScrollViewport>
      {overlay ? <KeyboardScrollCovered className="ui-keyboard-covered" style={{ height: `${overlay.covered}px`, flexShrink: 0 }}/> : null}
    </ConfigProvider>)}/>;
}
