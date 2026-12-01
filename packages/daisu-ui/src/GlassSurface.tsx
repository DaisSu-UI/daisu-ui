import { useConfigProvider } from './configContext.js';

/** Decorative material; the owning control keeps its content, size and events. */
export function GlassSurface({ className = '', interactive = true }: { className?: string; interactive?: boolean }) {
  const { theme } = useConfigProvider();
  return <blur-view className={`ui-glass-surface ${className}`} blur-radius="16px" blur-effect="glass" glass-style="regular" glass-interactive={interactive} ios-user-interface-style={theme} accessibility-element={false} />;
}
