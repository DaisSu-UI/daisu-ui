export function tabsIndex(items, value) {
    let index = items.findIndex(item => item.name !== undefined && item.name === value);
    if (index < 0 && typeof value === 'number' && Number.isInteger(value) && value >= 0 && value < items.length)
        index = value;
    if (index < 0 || items[index]?.disabled)
        index = items.findIndex(item => !item.disabled);
    return index;
}
export function nextTab(items, index, direction) {
    for (let i = index + direction; i >= 0 && i < items.length; i += direction)
        if (!items[i]?.disabled)
            return i;
    return index;
}
