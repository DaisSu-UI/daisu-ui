export function validRichTextMediaId(id) {
    return !!id && id.length <= 128 && !/[\s\u0000-\u001f\u007f]/.test(id);
}
