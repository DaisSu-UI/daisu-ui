import { createViewPart, createImagePart, createTextPart } from "./parts.jsx";
import { useLocale } from '../useLocale.js';
import { useContext, useEffect, useRef, useState } from '@lynx-js/react';
import { FormFieldContext } from '../formContext.js';
import { PartStateProvider, controllerPartState } from "./state.jsx";
export const errorOf = (reason, fallback) => reason instanceof Error ? reason : new Error(fallback);
function useUploadController({ fileList = emptyFiles, onChange, adapter, disabled: disabledProp, readonly = false, limit = 0, size = 88, deletable = true, showLimitNum = true, reupload = false, previewFullImage = true, imageMode = 'aspectFill', uploadIcon = 'plus', uploadText, loadingType = 'circular', loadingSize = 24, loadingColor = '#fff', beforeChoose, beforePreview, beforeRemove, onSuccess, onFail, onProgress, onPreview, onRemove, renderPreviewCover, className = '', evokeClassName = '', previewClassName = '', style, children, }) {
    const { t: localeText } = useLocale();
    const field = useContext(FormFieldContext), disabled = disabledProp ?? field?.disabled ?? false;
    const [progress, setProgress] = useState(null);
    const generation = useRef(0), choosing = useRef(false), removing = useRef(false), previewing = useRef(false);
    const latest = useRef({
        fileList,
        disabled,
        readonly,
        limit,
        adapter,
        onChange,
        onSuccess,
        onFail,
        onProgress,
        onPreview,
        onRemove,
    });
    latest.current = {
        fileList,
        disabled,
        readonly,
        limit,
        adapter,
        onChange,
        onSuccess,
        onFail,
        onProgress,
        onPreview,
        onRemove,
    };
    useEffect(() => {
        generation.current++;
        choosing.current = false;
        removing.current = false;
        previewing.current = false;
        setProgress(null);
        return () => {
            generation.current++;
        };
    }, [fileList, disabled, readonly, adapter, limit, reupload, deletable, previewFullImage]);
    const withinLimit = limit <= 0 || fileList.length < limit;
    const choose = async (target) => {
        'background only';
        if (disabled || readonly || choosing.current || (!target && !withinLimit))
            return;
        choosing.current = true;
        const ticket = generation.current;
        let acceptingProgress = false;
        try {
            const index = target ? fileList.indexOf(target) : -1;
            if (beforeChoose &&
                !(await beforeChoose({ fileList, ...(index < 0 ? {} : { reuploadIndex: index }) })))
                return;
            if (ticket !== generation.current)
                return;
            if (!adapter)
                throw new Error('未接入图片上传能力');
            acceptingProgress = true;
            const file = await adapter.chooseAndUpload((value) => {
                'background only';
                if (ticket !== generation.current || !acceptingProgress || !Number.isFinite(value))
                    return;
                const next = Math.max(0, Math.min(100, value));
                setProgress(next);
                latest.current.onProgress?.(next);
            });
            acceptingProgress = false;
            if (ticket !== generation.current || !file)
                return;
            if (!file.url)
                throw new Error('上传结果缺少图片地址');
            const current = latest.current, next = [...current.fileList], uploaded = { ...file, status: 'success' };
            if (target) {
                const location = next.indexOf(target);
                if (location < 0)
                    return;
                next[location] = uploaded;
            }
            else {
                if (current.limit > 0 && next.length >= current.limit)
                    return;
                next.push(uploaded);
            }
            current.onChange?.({ fileList: next });
            current.onSuccess?.(uploaded);
        }
        catch (reason) {
            if (ticket === generation.current)
                latest.current.onFail?.(errorOf(reason, localeText('upload.uploadFailed')));
        }
        finally {
            acceptingProgress = false;
            if (ticket === generation.current) {
                choosing.current = false;
                setProgress(null);
            }
        }
    };
    const remove = async (file, index) => {
        'background only';
        if (disabled || readonly || !deletable || file.status === 'loading' || removing.current)
            return;
        removing.current = true;
        const ticket = generation.current;
        try {
            if (!(await (beforeRemove?.(file, index) ?? true)) || ticket !== generation.current)
                return;
            const current = latest.current, location = current.fileList.indexOf(file);
            if (location >= 0) {
                current.onChange?.({ fileList: current.fileList.filter((_, i) => i !== location) });
                current.onRemove?.({ file, index: location });
            }
        }
        catch (reason) {
            if (ticket === generation.current)
                latest.current.onFail?.(errorOf(reason, localeText('upload.deleteFailed')));
        }
        finally {
            if (ticket === generation.current)
                removing.current = false;
        }
    };
    const preview = async (file, index) => {
        'background only';
        if (file.status === 'loading')
            return;
        if (reupload && !readonly) {
            await choose(file);
            return;
        }
        if (previewing.current)
            return;
        previewing.current = true;
        const ticket = generation.current;
        try {
            // A normal thumbnail tap has no asynchronous gate. Yielding here lets an
            // unrelated parent render invalidate this tap before the preview opens.
            if (beforePreview && !(await beforePreview(file, index)))
                return;
            if (ticket !== generation.current)
                return;
            const current = latest.current, location = current.fileList.indexOf(file);
            if (location < 0)
                return;
            current.onPreview?.({ file, index: location });
            if (previewFullImage) {
                if (current.adapter?.preview)
                    await current.adapter.preview(current.fileList, location);
                else if (!current.onPreview)
                    throw new Error('未接入图片预览能力');
            }
        }
        catch (reason) {
            if (ticket === generation.current)
                latest.current.onFail?.(errorOf(reason, localeText('upload.previewFailed')));
        }
        finally {
            if (ticket === generation.current)
                previewing.current = false;
        }
    };
    const dimension = Number.isFinite(size) ? Math.max(0, size) : 88;
    return {
        disabled,
        className,
        dimension,
        style,
        fileList,
        previewClassName,
        preview,
        reupload,
        readonly,
        localeText,
        imageMode,
        loadingType,
        loadingSize,
        loadingColor,
        deletable,
        remove,
        renderPreviewCover,
        withinLimit,
        children,
        evokeClassName,
        choose,
        uploading: progress !== null,
        progress: progress ?? 0,
        uploadText,
        uploadIcon,
        limit,
        showLimitNum,
    };
}
/** Unstyled state/interaction root. The render callback supplies structure and visuals. */
export function UploadRoot({ render, ...props }) {
    const state = useUploadController(props);
    return state == null ? null : (<PartStateProvider state={controllerPartState(state)}>{render(state)}</PartStateProvider>);
}
export const emptyFiles = [];
export const UploadFrame = createViewPart('UploadFrame');
export const UploadPreview = createViewPart('UploadPreview');
export const UploadPicture = createViewPart('UploadPicture');
export const UploadImage = createImagePart('UploadImage');
export const UploadBorder = createViewPart('UploadBorder');
export const UploadStatus = createViewPart('UploadStatus');
export const UploadRemove = createViewPart('UploadRemove');
export const UploadEvokeSlot = createViewPart('UploadEvokeSlot');
export const UploadCount = createTextPart('UploadCount');
