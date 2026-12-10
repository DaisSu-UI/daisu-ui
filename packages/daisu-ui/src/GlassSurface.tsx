import { useConfigProvider } from './configContext.js';
import type { ButtonGlassOptions } from './buttonEffect.js';

/** Decorative material; the owning control keeps its content, size and events. */
export function GlassSurface({ className = '', interactive = true, options }: { className?: string; interactive?: boolean; options?: ButtonGlassOptions }) {
  const { theme, button } = useConfigProvider();
  const glass: ButtonGlassOptions = { ...button.glass, ...Object.fromEntries(Object.entries(options ?? {}).filter(([, value]) => value !== undefined)) };
  const radius = typeof glass.blurRadius === 'number' && Number.isFinite(glass.blurRadius) && glass.blurRadius >= 0 ? glass.blurRadius : 16;
  const border = typeof glass.borderWidth === 'number' && Number.isFinite(glass.borderWidth) && glass.borderWidth >= 0 ? glass.borderWidth : undefined;
  return <blur-view className={`ui-glass-surface ${className}`} blur-radius={`${radius}px`} blur-effect="glass"
    enable-auto-blur={typeof glass.autoUpdate === 'boolean' ? glass.autoUpdate : undefined}
    glass-style={glass.style === 'clear' ? 'clear' : 'regular'} glass-interactive={interactive && glass.interactive === true}
    ios-user-interface-style={theme} accessibility-element={false}
    style={{ backgroundColor: glass.backgroundColor, borderColor: glass.borderColor, borderWidth: border === undefined ? undefined : `${border}px` }} />;
}

export function GlassBackdrop({ glass, active = true, thick = false }: {
  glass?: ButtonGlassOptions;
  active?: boolean;
  thick?: boolean;
}) {
  return (
    <view
      className={`ui-glass-backdrop ${thick ? 'ui-glass-backdrop-thick' : ''}`}
      flatten={false}
      accessibility-elements-hidden
      user-interaction-enabled={false}
      native-interaction-enabled={false}
    >
      <GlassSurface interactive={false} options={active ? glass : { ...glass, autoUpdate: false }} />
    </view>
  );
}
