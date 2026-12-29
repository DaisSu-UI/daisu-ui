import { useCallback, useRef, useState } from '@lynx-js/react';
/** Each caller owns its notification and defaults; there is no global selector registry. */
export function useNotify(initialOptions = {}) {
    const initial = useRef({ ...initialOptions }), defaults = useRef({ ...initialOptions });
    const [options, setOptions] = useState({}), [visible, setVisible] = useState(false), [requestKey, setRequestKey] = useState(0);
    const showNotify = useCallback((input) => {
        'background only';
        setOptions({ ...defaults.current, ...(typeof input === 'object' ? input : { message: input }) });
        setRequestKey(value => value + 1);
        setVisible(true);
    }, []);
    const closeNotify = useCallback(() => {
        'background only';
        setVisible(false);
    }, []);
    const setNotifyDefaultOptions = useCallback((input) => {
        'background only';
        defaults.current = { ...defaults.current, ...input };
    }, []);
    const resetNotifyDefaultOptions = useCallback(() => {
        'background only';
        defaults.current = { ...initial.current };
    }, []);
    const props = { options, visible, requestKey, onChange: setVisible };
    return { props, showNotify, closeNotify, setNotifyDefaultOptions, resetNotifyDefaultOptions };
}
