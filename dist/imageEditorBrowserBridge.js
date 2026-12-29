import { useEffect, useRef, useMemo } from '@lynx-js/react';
import { createImageEditorAdapter } from './imageEditorAdapter.js';
/** Async custom-element operations reply by id; invoke itself returns a cloneable boolean. */
export function useImageEditorBrowserBridge() {
    const node = useRef(null), sequence = useRef(0);
    const pending = useRef(new Map());
    const adapter = useMemo(() => createImageEditorAdapter((method, params) => {
        'background only';
        return new Promise((resolve, reject) => {
            const id = ++sequence.current;
            const fail = (message) => {
                const item = pending.current.get(id);
                if (!item)
                    return;
                clearTimeout(item.timer);
                pending.current.delete(id);
                item.reject(new Error(message));
            };
            const timer = setTimeout(() => fail('Image processor timed out'), 60000);
            pending.current.set(id, { resolve, reject, timer });
            if (!node.current) {
                fail('Register @daisu-ui/ui/web before mounting lynx-view');
                return;
            }
            node.current.invoke({ method: 'process', params: { id, method, params },
                fail: () => fail('Register @daisu-ui/ui/web before mounting lynx-view') }).exec();
        });
    }), []);
    const reply = ({ detail }) => {
        'background only';
        const item = pending.current.get(detail.id);
        if (!item)
            return;
        pending.current.delete(detail.id);
        clearTimeout(item.timer);
        if (detail.error)
            item.reject(new Error(detail.error));
        else
            item.resolve(detail.result);
    };
    useEffect(() => () => {
        for (const item of pending.current.values()) {
            clearTimeout(item.timer);
            item.reject(new Error('Image editor disposed'));
        }
        pending.current.clear();
    }, []);
    return { node, adapter, reply };
}
