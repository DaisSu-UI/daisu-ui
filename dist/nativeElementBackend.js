/** 平台决定后端，能力声明决定是否允许创建原生扩展；显式 mode 保持可覆盖。 */
export function resolveElementBackend(element, requested = 'auto', platform = '', data) {
    if (requested !== 'auto')
        return requested;
    const input = data && typeof data === 'object' ? data : undefined;
    const name = platform.toLowerCase();
    if (name === 'web' || name === 'web-ssr')
        return 'browser';
    const native = ['android', 'ios', 'harmony', 'windows', 'macos', 'pc'].includes(name);
    if (!native && input?.browserMedia === true)
        return 'browser';
    return input?.nativeElements?.[element] === true ? 'native' : 'none';
}
