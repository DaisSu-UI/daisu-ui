const statuses = [
    'saved', 'download-started', 'permission-denied', 'download-failed',
    'save-failed', 'unsupported', 'invalid-source', 'busy',
];
/** 不把旧宿主的 true 或空响应解释为保存成功。 */
export function normalizeImageSaveResult(input) {
    const status = input && typeof input === 'object' && 'status' in input ? input.status : undefined;
    return { status: statuses.includes(status) ? status : 'save-failed' };
}
