import { useCallback, useState } from '@lynx-js/react';
export function useToast() {
    const [options, setOptions] = useState({});
    const [visible, setVisible] = useState(false);
    const [requestKey, setRequestKey] = useState(0);
    const show = useCallback((input) => {
        'background only';
        setOptions(typeof input === 'string' ? { msg: input } : input);
        setRequestKey(value => value + 1);
        setVisible(true);
    }, []);
    const close = useCallback(() => {
        'background only';
        setVisible(false);
    }, []);
    const withIcon = (iconName, input) => {
        'background only';
        const next = typeof input === 'string' ? { msg: input } : input;
        show({ ...(iconName === 'loading' ? { duration: 0 } : {}), ...next, iconName });
    };
    const props = { show: visible, options, requestKey, onChange: setVisible };
    return { props, show, close, success: (input) => withIcon('success', input), error: (input) => withIcon('error', input), alert: (input) => withIcon('alert', input), warning: (input) => withIcon('warning', input), info: (input) => withIcon('info', input), loading: (input) => withIcon('loading', input) };
}
