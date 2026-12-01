import { useEffect, useState } from '@lynx-js/react';
import type { ReactNode } from '@lynx-js/react';
import type { IntersectionObserver } from '@lynx-js/types';
let panelSequence = 0;
const pendingPanels = new Set<() => void>();
let mountTimer: ReturnType<typeof setTimeout> | undefined;
function schedulePanel(mount: () => void) {
  'background only';
  const flush = () => {
    'background only';
    mountTimer = undefined;
    const next = pendingPanels.values().next().value;
    if (next) { pendingPanels.delete(next); next(); }
    if (pendingPanels.size) mountTimer = setTimeout(flush, 64);
  };
  pendingPanels.add(mount);
  if (!mountTimer) mountTimer = setTimeout(flush, 64);
  return () => { 'background only'; pendingPanels.delete(mount); if (!pendingPanels.size) { clearTimeout(mountTimer); mountTimer = undefined; } };
}

/** Mount nearby examples once; preserve offscreen selections after their first visit. */
export function DeferredDemoPanel({ initial = false, height, fallbackDelay = 1000, onVisibilityChange, children }: { initial?: boolean; height: number; fallbackDelay?: number | false; onVisibilityChange?: (visible: boolean) => void; children: ReactNode }) {
  const [mounted, setMounted] = useState(initial), [laidOut, setLaidOut] = useState(false), [id, setId] = useState('');
  useEffect(() => { setId(`demo-deferred-panel-${++panelSequence}`); }, []);
  useEffect(() => {
    if (!id || (mounted && !onVisibilityChange)) return;
    let active = true, observer: IntersectionObserver | undefined, cancelMount: (() => void) | undefined;
    const mount = () => { 'background only'; if (active) { active = false; setMounted(true); } };
    const request = () => { 'background only'; if (active && !cancelMount) cancelMount = schedulePanel(mount); };
    // Some hosts accept observe() before the node is available and never call back.
    // A bounded, staggered fallback prevents permanently empty examples.
    const fallback = fallbackDelay === false ? undefined : setTimeout(request, fallbackDelay);
    try {
      if (typeof lynx.createIntersectionObserver !== 'function') { onVisibilityChange?.(true); request(); }
      else {
        observer = lynx.createIntersectionObserver({ componentId: '' });
        observer.relativeToViewport({ top: 200, bottom: 200 });
        observer.observe(`#${id}`, entry => { 'background only'; const visible = entry.isIntersecting || entry.intersectionRatio > 0; onVisibilityChange?.(visible); if (visible) request(); else { cancelMount?.(); cancelMount = undefined; } });
      }
    } catch { onVisibilityChange?.(true); request(); }
    return () => { active = false; clearTimeout(fallback); cancelMount?.(); observer?.disconnect(); };
  }, [mounted, id, laidOut, fallbackDelay, onVisibilityChange]);
  return <view id={id || undefined} className="demo-deferred-panel" flatten={false} bindlayoutchange={event => { 'background only'; if (event.detail.width > 0 && event.detail.height > 0) setLaidOut(true); }} style={{ width: '100%', minHeight: `${height}px`, display: 'flex', flexDirection: 'column', flexShrink: 0 }}>{mounted ? children : null}</view>;
}
