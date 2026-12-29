import { useCallback, useState } from '@lynx-js/react';
/** Every hook owns one preview; mount its props on a matching ImagePreview. */
export function useImagePreview(defaults = {}) {
    const [show, setShow] = useState(false), [options, setOptions] = useState(defaults), [requestKey, setRequestKey] = useState(0);
    const previewImage = useCallback((input) => {
        'background only';
        setOptions(Array.isArray(input) ? { images: input } : input);
        setRequestKey(value => value + 1);
        setShow(true);
    }, []);
    const closeImagePreview = useCallback(() => {
        'background only';
        setShow(false);
    }, []);
    const props = { ...defaults, options, show, onShowChange: setShow, requestKey };
    return { props, previewImage, closeImagePreview };
}
