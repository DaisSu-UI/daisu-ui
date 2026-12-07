import { useEffect, useRef, useMemo } from '@lynx-js/react';
import type { NodesRef, StandardProps } from '@lynx-js/types';
import { createImageEditorAdapter } from './imageEditorAdapter.js';
export type ImageEditorProcessorReply = { id: number; result?: unknown; error?: string };
export type ImageEditorProcessorProps = StandardProps & {
  ref?: { current: NodesRef | null };
  bindprocessorreply?: (event: { detail: ImageEditorProcessorReply }) => void;
};
declare module '@lynx-js/types' {
  interface IntrinsicElements { 'daisu-image-editor-processor': ImageEditorProcessorProps }
}
declare global {
  namespace JSX { interface IntrinsicElements { 'daisu-image-editor-processor': ImageEditorProcessorProps } }
}
/** Async custom-element operations reply by id; invoke itself returns a cloneable boolean. */
export function useImageEditorBrowserBridge() {
  const node = useRef<NodesRef | null>(null), sequence = useRef(0);
  const pending = useRef(new Map<number, { resolve: (v: unknown) => void; reject: (e: Error) => void; timer: ReturnType<typeof setTimeout> }>());
  const adapter = useMemo(() => createImageEditorAdapter((method, params) => {
    'background only';
    return new Promise((resolve, reject) => {
      const id = ++sequence.current;
      const fail = (message: string) => { const item = pending.current.get(id); if (!item) return;
        clearTimeout(item.timer); pending.current.delete(id); item.reject(new Error(message)); };
      const timer = setTimeout(() => fail('Image processor timed out'), 60000);
      pending.current.set(id, { resolve, reject, timer });
      if (!node.current) { fail('Register @daisu-ui/ui/web before mounting lynx-view'); return; }
      node.current.invoke({ method: 'process', params: { id, method, params },
        fail: () => fail('Register @daisu-ui/ui/web before mounting lynx-view') }).exec();
    });
  }), []);
  const reply = ({ detail }: { detail: ImageEditorProcessorReply }) => {
    'background only';
    const item = pending.current.get(detail.id); if (!item) return;
    pending.current.delete(detail.id); clearTimeout(item.timer);
    if (detail.error) item.reject(new Error(detail.error)); else item.resolve(detail.result);
  };
  useEffect(() => () => {
    for (const item of pending.current.values()) { clearTimeout(item.timer); item.reject(new Error('Image editor disposed')); }
    pending.current.clear();
  }, []);
  return { node, adapter, reply };
}
