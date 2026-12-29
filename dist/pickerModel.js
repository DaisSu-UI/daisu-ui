export function normalizePickerColumns(columns, fields = {}) {
    const { valueKey = 'value', labelKey = 'label', childrenKey = 'children' } = fields;
    const normalize = (items) => items.flatMap(item => {
        if (typeof item === 'string' || typeof item === 'number')
            return [{ value: item, label: String(item) }];
        const record = item, value = record[valueKey];
        if (typeof value !== 'string' && typeof value !== 'number')
            return [];
        return [{ ...record, value, label: String(record[labelKey] ?? value), disabled: !!record.disabled, children: Array.isArray(record[childrenKey]) ? normalize(record[childrenKey]) : undefined }];
    });
    return Array.isArray(columns[0]) ? columns.map(normalize) : [normalize(columns)];
}
export function nearestPickerIndex(items, position) {
    if (!items.length)
        return -1;
    const target = Math.max(0, Math.min(items.length - 1, Math.round(position)));
    for (let distance = 0; distance < items.length; distance++) {
        if (items[target + distance] && !items[target + distance].disabled)
            return target + distance;
        if (items[target - distance] && !items[target - distance].disabled)
            return target - distance;
    }
    return -1;
}
export function pickerColumns(columns, value, cascade = false, fields = {}) {
    return resolvePickerColumns(normalizePickerColumns(columns, fields), value, cascade);
}
export function resolvePickerColumns(normalized, value, cascade) {
    if (!cascade)
        return normalized;
    const result = [];
    let items = normalized[0] ?? [];
    while (items.length) {
        const index = items.findIndex(item => item.value === value[result.length] && !item.disabled);
        result.push(items);
        items = items[index < 0 ? nearestPickerIndex(items, 0) : index]?.children ?? [];
    }
    return result;
}
export function pickerSelection(props, columnIndex = -1) {
    const columns = pickerColumns(props.columns, props.value ?? [], props.cascade, props);
    const selectedIndexes = columns.map((items, index) => {
        const found = items.findIndex(item => item.value === props.value?.[index] && !item.disabled);
        return found < 0 ? nearestPickerIndex(items, 0) : found;
    });
    const selectedOptions = columns.flatMap((items, index) => items[selectedIndexes[index]] ? [items[selectedIndexes[index]]] : []);
    const value = selectedOptions.map(item => item.value);
    return { value, selectedItems: selectedOptions, selectedValues: value, selectedOptions, selectedLabels: selectedOptions.map(item => item.label), selectedIndexes, columnIndex };
}
