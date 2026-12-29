import { ConfigRoot, ConfigFrame } from "./primitives/Config.jsx";
export { useConfigProvider } from './configContext.js';
export function ConfigProvider(props) {
    return (<ConfigRoot {...props} render={({ config, scope, className, style, children }) => (<ConfigFrame className={`ui-config-provider theme-${config.theme} ${className}`} style={{ ...style, ...scope }}>
          {children}
        </ConfigFrame>)}/>);
}
