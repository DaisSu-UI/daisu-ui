import { useEffect, useRef, useState } from '@lynx-js/react';
import { normalizeImageSaveResult } from './imageSave.js';
/** Internal controller shared by the styled preview and its unstyled root. */
export function useImagePreviewSave(input) {
    const [menuVisible, setMenuVisible] = useState(false);
    const [saving, setSaving] = useState(false);
    const [saveResult, setSaveResult] = useState(null);
    const [resultKey, setResultKey] = useState(0);
    const latest = useRef(input);
    latest.current = input;
    const target = useRef(null);
    const pending = useRef(false);
    const mounted = useRef(false);
    const generation = useRef(0);
    const closeSaveMenu = () => {
        'background only';
        if (!target.current)
            return false;
        target.current = null;
        setMenuVisible(false);
        latest.current.settings.onSaveMenuChange?.(false);
        return true;
    };
    const resetSave = () => {
        'background only';
        generation.current++;
        closeSaveMenu();
        setSaveResult(null);
    };
    useEffect(() => {
        mounted.current = true;
        return () => {
            mounted.current = false;
            generation.current++;
            target.current = null;
        };
    }, []);
    useEffect(() => {
        resetSave();
    }, [input.visible, input.requestKey, input.revision, input.images, input.adapter, input.settings.saveable]);
    const openSaveMenu = (index) => {
        'background only';
        const { visible, images, adapter, settings } = latest.current;
        if (!visible)
            return;
        const token = generation.current;
        settings.onLongPress?.(index);
        if (token !== generation.current)
            return;
        // A long press opens the library menu; only an explicit save tap calls the host.
        const url = images[index];
        if (!adapter || settings.saveable === false || typeof url !== 'string' || !url.trim())
            return;
        setSaveResult(null);
        const alreadyOpen = !!target.current;
        target.current = Object.freeze({ url, index });
        setMenuVisible(true);
        if (!alreadyOpen)
            settings.onSaveMenuChange?.(true);
    };
    const saveImage = async () => {
        'background only';
        const source = latest.current;
        const request = target.current;
        if (!source.visible || !source.adapter || source.settings.saveable === false || !request || pending.current)
            return;
        pending.current = true;
        setSaving(true);
        const token = generation.current;
        let result;
        try {
            result = normalizeImageSaveResult(await source.adapter.save(request));
        }
        catch {
            result = { status: 'save-failed' };
        }
        finally {
            pending.current = false;
            if (mounted.current)
                setSaving(false);
        }
        const current = latest.current;
        if (!mounted.current || generation.current !== token || !current.visible ||
            current.adapter !== source.adapter || current.images !== source.images ||
            current.requestKey !== source.requestKey || current.revision !== source.revision ||
            current.settings.saveable === false)
            return;
        closeSaveMenu();
        setSaveResult(result);
        setResultKey(value => value + 1);
        current.settings.onSaveResult?.({ ...request, result });
    };
    return {
        saveEnabled: !!input.adapter && input.settings.saveable !== false,
        isSaveMenuOpen: () => {
            'background only';
            return target.current !== null;
        },
        saveMenuVisible: menuVisible,
        saving,
        saveResult,
        resultKey,
        openSaveMenu,
        closeSaveMenu,
        saveImage,
        resetSave,
        dismissSaveResult: () => {
            'background only';
            setSaveResult(null);
        },
    };
}
