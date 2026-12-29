import { KeyboardProviderRoot } from "./primitives/KeyboardAvoidance.jsx";
/** Share keyboard state between page fields, scroll viewports, overlays and host lifecycle hooks. */
export function KeyboardProvider(props) { return <KeyboardProviderRoot {...props}/>; }
