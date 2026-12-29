const defaults = {
    enter: [0.22, 1, 0.36, 1],
    leave: [0.32, 0, 0.2, 1],
};
/** Runtime callers may supply JSON; reject malformed curves before passing them to Motion. */
export function resolveSharedEasing(input, phase) {
    const value = input && typeof input === 'object' && !Array.isArray(input)
        ? input[phase] : input;
    if (value === 'linear' || value === 'easeIn' || value === 'easeOut' || value === 'easeInOut')
        return value;
    if (Array.isArray(value) && value.length === 4
        && value.every(point => typeof point === 'number' && Number.isFinite(point) && point >= 0 && point <= 1))
        return [value[0], value[1], value[2], value[3]];
    return defaults[phase];
}
