export function segmentedOptions(options) {
    return options.map(option => typeof option === 'object' ? option : { value: option });
}
/** Invalid or absent values display the first option, without emitting a change. */
export function segmentedIndex(options, value) {
    const index = options.findIndex(option => option.value === value);
    return index >= 0 ? index : options.length ? 0 : -1;
}
