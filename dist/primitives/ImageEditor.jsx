import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from '@lynx-js/react';
import { useConfigProvider } from '../configContext.js';
import { useImageEditorBrowserBridge } from '../imageEditorBrowserBridge.js';
import { imageEditorMode, validateImageEditorResult, validateImageEditorSource } from '../imageEditorAdapter.js';
import { newImageEditorDraft, imageEditorAspect, imageEditorRequest } from '../imageEditorModel.js';
import { useLocale } from '../useLocale.js';
function release(adapter, uri) {
    'background only';
    if (uri) {
        try {
            void Promise.resolve(adapter?.release?.(uri)).catch(() => { });
        }
        catch { /* best-effort disposal */ }
    }
}
function useImageEditorController(props, ref) {
    const config = useConfigProvider(), { t } = useLocale(), browser = useImageEditorBrowserBridge();
    const mode = imageEditorMode(props.mode, typeof SystemInfo === 'undefined' ? '' : String(SystemInfo.platform));
    const adapter = props.adapter === null ? null : mode === 'browser' ? browser.adapter
        : props.adapter ?? config.imageEditorAdapter;
    const [innerShow, setInnerShow] = useState(true);
    const show = props.show ?? innerShow;
    const viewport = useRef(null);
    const [source, setSource] = useState();
    const [draft, setDraft] = useState(() => newImageEditorDraft(props.aspectRatio));
    const [error, setError] = useState(''), [loading, setLoading] = useState(false), [busy, setBusy] = useState(false);
    const [override, setOverride] = useState();
    const [revision, setRevision] = useState(0);
    const uri = override?.parent === props.src ? override.uri : props.src;
    const session = useRef(0), exporting = useRef(false), operating = useRef(false), mounted = useRef(true);
    const history = useRef({ items: [draft], index: 0 });
    const latest = useRef({ props, source, adapter, show, mode });
    latest.current = { props, source, adapter, show, mode };
    const report = (reason, phase) => {
        'background only';
        const message = String(reason instanceof Error ? reason.message : reason);
        setError(message);
        latest.current.props.onError?.({ message, phase });
    };
    const commit = (value) => {
        'background only';
        if (!latest.current.show || exporting.current)
            return;
        const h = history.current;
        if (JSON.stringify(h.items[h.index]) !== JSON.stringify(value)) {
            h.items = [...h.items.slice(0, h.index + 1), { ...value }].slice(-100);
            h.index = h.items.length - 1;
            setDraft({ ...value });
            latest.current.props.onChange?.({ ...value });
        }
    };
    useEffect(() => {
        mounted.current = true;
        return () => { mounted.current = false; session.current++; };
    }, []);
    useEffect(() => {
        const token = ++session.current;
        let prepared;
        exporting.current = false;
        operating.current = false;
        setBusy(false);
        setSource(undefined);
        setError('');
        const initial = newImageEditorDraft(props.aspectRatio);
        history.current = { items: [initial], index: 0 };
        setDraft(initial);
        if (!show) {
            setLoading(false);
            return;
        }
        try {
            imageEditorAspect(initial.aspectRatio);
            if (!Number.isFinite(props.maxScale ?? 8) || (props.maxScale ?? 8) < 1 || (props.maxScale ?? 8) > 20)
                throw new Error('maxScale must be between 1 and 20');
            if (!Number.isFinite(props.timeout ?? 60000) || (props.timeout ?? 60000) < 1)
                throw new Error('timeout must be positive');
            if (mode === 'none' || !adapter)
                throw new Error(t('imageEditor.unsupported'));
        }
        catch (reason) {
            setLoading(false);
            report(reason, 'config');
            return;
        }
        if (!uri) {
            setLoading(false);
            return;
        }
        setLoading(true);
        const timer = setTimeout(() => {
            if (token !== session.current)
                return;
            session.current++;
            setLoading(false);
            report(t('imageEditor.timeout'), 'prepare');
        }, props.timeout ?? 60000);
        Promise.resolve().then(() => adapter.prepare({ uri })).then(result => {
            clearTimeout(timer);
            if (token !== session.current || !mounted.current) {
                release(adapter, result.uri);
                return;
            }
            try {
                prepared = validateImageEditorSource(result);
            }
            catch (reason) {
                release(adapter, result.uri);
                throw reason;
            }
            setSource(prepared);
            setLoading(false);
            latest.current.props.onImgLoaded?.({ res: { width: prepared.width, height: prepared.height } });
        }).catch(reason => { clearTimeout(timer); if (token === session.current && mounted.current) {
            setLoading(false);
            report(reason, 'prepare');
        } });
        return () => { clearTimeout(timer); if (session.current === token)
            session.current++; release(adapter, prepared?.uri); };
    }, [show, uri, adapter, mode, props.aspectRatio, props.maxScale, props.timeout, revision, t]);
    const apply = (update) => {
        'background only';
        if (!source || !show || exporting.current || operating.current || !viewport.current)
            return false;
        const token = session.current;
        operating.current = true;
        void viewport.current.read().then(snapshot => {
            if (token === session.current && mounted.current && !exporting.current)
                commit(update(snapshot.draft));
        }).catch(reason => { if (token === session.current)
            report(reason, 'config'); })
            .finally(() => { if (token === session.current)
            operating.current = false; });
        return true;
    };
    const choose = () => {
        'background only';
        if (!show || !adapter?.chooseImage || exporting.current || operating.current)
            return false;
        const token = session.current;
        operating.current = true;
        void adapter.chooseImage().then(next => {
            if (next && token === session.current && mounted.current)
                setOverride({ parent: props.src, uri: next });
        }).catch(reason => { if (token === session.current)
            report(reason, 'prepare'); })
            .finally(() => { if (token === session.current)
            operating.current = false; });
        return true;
    };
    const confirm = () => {
        'background only';
        if (!source || !adapter || !show || exporting.current || operating.current || !viewport.current)
            return false;
        const token = session.current;
        exporting.current = true;
        setBusy(true);
        setError('');
        const currentAdapter = adapter, currentProps = props;
        let expired = false;
        const timer = setTimeout(() => {
            if (token !== session.current || !mounted.current)
                return;
            expired = true;
            exporting.current = false;
            setBusy(false);
            report(t('imageEditor.timeout'), 'export');
        }, props.timeout ?? 60000);
        void viewport.current.read().then(async (snapshot) => {
            'background only';
            if (!snapshot.viewport.width || !snapshot.viewport.height)
                throw new Error('Image editor layout is not ready');
            const request = imageEditorRequest(source, snapshot.viewport, snapshot.draft, currentProps);
            const result = await currentAdapter.export(request);
            if (expired || token !== session.current || !mounted.current || !latest.current.show) {
                release(currentAdapter, result.tempFilePath);
                return;
            }
            let validated;
            try {
                validated = validateImageEditorResult(result, request);
            }
            catch (reason) {
                release(currentAdapter, result.tempFilePath);
                throw reason;
            }
            currentProps.onConfirm?.(validated, request);
            setInnerShow(false);
            currentProps.onShowChange?.(false);
        }).catch(reason => { if (!expired && token === session.current && mounted.current)
            report(reason, 'export'); })
            .finally(() => { clearTimeout(timer); if (!expired && token === session.current && mounted.current) {
            exporting.current = false;
            setBusy(false);
        } });
        return true;
    };
    const cancel = () => {
        'background only';
        if (!latest.current.show)
            return;
        session.current++;
        exporting.current = false;
        setBusy(false);
        setInnerShow(false);
        latest.current.props.onShowChange?.(false);
        latest.current.props.onCancel?.();
    };
    const methods = {
        confirm, chooseImage: choose, cancel,
        rotate(degrees = 90) {
            'background only';
            if (props.disabledRotate || !Number.isFinite(degrees) || degrees % 90 !== 0)
                return false;
            return apply(d => ({ ...d, rotation: ((d.rotation + degrees % 360 + 360) % 360), panX: 0, panY: 0 }));
        },
        setRotate(degrees) {
            'background only';
            if (props.disabledRotate || !Number.isFinite(degrees) || degrees % 90 !== 0)
                return false;
            return apply(d => ({ ...d, rotation: ((degrees % 360 + 360) % 360), panX: 0, panY: 0 }));
        },
        zoom(factor) {
            'background only';
            if (!Number.isFinite(factor) || factor <= 0)
                return false;
            return apply(d => ({ ...d, zoom: Math.min(props.maxScale ?? 8, Math.max(1, d.zoom * factor)) }));
        },
        flip(axis) {
            'background only';
            return apply(d => ({ ...d, [axis === 'horizontal' ? 'flipX' : 'flipY']: !(axis === 'horizontal' ? d.flipX : d.flipY) }));
        },
        setAspectRatio(aspectRatio) {
            'background only';
            try {
                imageEditorAspect(aspectRatio);
            }
            catch {
                return false;
            }
            return apply(d => ({ ...d, aspectRatio, frameX: 1, frameY: 1, panX: 0, panY: 0 }));
        },
        reset() {
            'background only';
            return apply(() => newImageEditorDraft(props.aspectRatio));
        },
        undo() {
            'background only';
            if (exporting.current || operating.current || history.current.index <= 0)
                return false;
            const h = history.current;
            setDraft({ ...h.items[--h.index] });
            props.onChange?.({ ...h.items[h.index] });
            return true;
        },
        redo() {
            'background only';
            const h = history.current;
            if (exporting.current || operating.current || h.index >= h.items.length - 1)
                return false;
            setDraft({ ...h.items[++h.index] });
            props.onChange?.({ ...h.items[h.index] });
            return true;
        },
        releaseResult(result) {
            'background only';
            release(adapter, result.tempFilePath);
        },
    };
    useImperativeHandle(ref, () => methods);
    return { props, show, mode, adapter, browser, viewport, source, draft, error, loading, busy, methods, commit, t,
        canUndo: history.current.index > 0, canRedo: history.current.index < history.current.items.length - 1,
        retry: () => {
            'background only';
            setRevision(n => n + 1);
        },
    };
}
export const ImageEditorRoot = forwardRef(function ImageEditorRoot({ render, ...props }, ref) {
    return render(useImageEditorController(props, ref));
});
