const object = (input) => {
    if (!input || typeof input !== 'object')
        throw new Error('Invalid image editor response');
    return input;
};
export function validateImageEditorSource(input) {
    const v = object(input);
    if (typeof v.uri !== 'string' || !v.uri.trim() || !Number.isInteger(v.width) || !Number.isInteger(v.height)
        || Number(v.width) <= 0 || Number(v.height) <= 0 || Number(v.width) * Number(v.height) > 24000000)
        throw new Error('Invalid image source (maximum 24 megapixels)');
    return { uri: v.uri, width: Number(v.width), height: Number(v.height) };
}
export function validateImageEditorResult(input, request) {
    const v = object(input);
    if (typeof v.tempFilePath !== 'string' || !v.tempFilePath.trim()
        || v.width !== request.output.width || v.height !== request.output.height || v.fileType !== request.output.fileType)
        throw new Error('Image export did not return the requested file and dimensions');
    return { tempFilePath: v.tempFilePath, width: Number(v.width), height: Number(v.height), fileType: v.fileType };
}
/** Use the application's request/reply bridge; this package does not assume a channel name. */
export function createImageEditorAdapter(call) {
    const discard = async (value, key) => {
        if (value && typeof value === 'object' && typeof value[key] === 'string') {
            try {
                await call('media.image.release', { uri: value[key] });
            }
            catch { /* host owner cleans up */ }
        }
    };
    return {
        async prepare(request) {
            const value = await call('media.image.prepare', request);
            try {
                return validateImageEditorSource(value);
            }
            catch (error) {
                await discard(value, 'uri');
                throw error;
            }
        },
        async export(request) {
            const value = await call('media.image.export', { ...request });
            try {
                return validateImageEditorResult(value, request);
            }
            catch (error) {
                await discard(value, 'tempFilePath');
                throw error;
            }
        },
        async release(uri) { await call('media.image.release', { uri }); },
        async chooseImage() {
            const value = await call('media.image.choose', {});
            if (value === null)
                return null;
            const uri = object(value).uri;
            if (typeof uri !== 'string' || !uri.trim())
                throw new Error('Invalid image picker response');
            return uri;
        },
    };
}
export function imageEditorMode(mode = 'auto', platform = '') {
    return mode !== 'auto' ? mode : ['web', 'web-ssr', 'browser'].includes(platform.toLowerCase()) ? 'browser' : 'app';
}
