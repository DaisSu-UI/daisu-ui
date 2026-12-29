import { useCallback, useState } from '@lynx-js/react';
/** Each hook owns one explicitly mounted preview, with no global selector state. */
export function useVideoPreview(defaults = {}) {
    const [show, setShow] = useState(false), [options, setOptions] = useState(), [requestKey, setRequestKey] = useState(0);
    const previewVideo = useCallback((video) => {
        'background only';
        setOptions(video);
        setRequestKey(v => v + 1);
        setShow(true);
    }, []);
    const closeVideoPreview = useCallback(() => {
        'background only';
        setShow(false);
    }, []);
    const props = { ...defaults, options, show, onShowChange: setShow, requestKey };
    return { props, previewVideo, closeVideoPreview };
}
