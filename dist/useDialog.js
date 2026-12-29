import { useCallback, useEffect, useRef, useState } from '@lynx-js/react';
export function useDialog() {
    const [options, setOptions] = useState({});
    const [requestKey, setRequestKey] = useState(0);
    const [visible, setVisible] = useState(false);
    const pending = useRef(null);
    const settle = useCallback((result) => {
        'background only';
        const current = pending.current;
        pending.current = null;
        setVisible(false);
        if (result.action === 'confirm' || result.action === 'action')
            current?.resolve(result);
        else
            current?.reject(result);
    }, []);
    useEffect(() => () => { pending.current?.reject({ action: 'close', value: '' }); pending.current = null; }, []);
    const show = useCallback((input) => {
        'background only';
        pending.current?.reject({ action: 'close', value: '' });
        const next = typeof input === 'string' ? { msg: input } : input;
        setOptions(next);
        setRequestKey(v => v + 1);
        setVisible(true);
        const promise = new Promise((resolve, reject) => { pending.current = { resolve, reject }; });
        // Mark the original Promise handled even when a caller intentionally ignores cancellation.
        void promise.catch(() => { });
        return promise;
    }, []);
    const withType = (type, input) => show({ ...(typeof input === 'string' ? { msg: input } : input), type });
    const props = { ...options, requestKey, show: visible, onResult: settle };
    return { props, show, alert: (input) => withType('alert', input), confirm: (input) => withType('confirm', input), prompt: (input) => withType('prompt', input), close: () => settle({ action: 'close', value: '' }) };
}
