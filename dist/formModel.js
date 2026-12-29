export const formPath = (path) => Array.isArray(path) ? path.map(String).join('.') : String(path).replace(/\[(\d+)\]/g, '.$1');
export const includesFormPath = (parent, child) => parent === child || child.startsWith(`${parent}.`);
export function formValue(model, path) { return formPath(path).split('.').reduce((value, key) => value !== null && typeof value === 'object' ? value[key] : undefined, model); }
export function copyFormValue(value) { if (Array.isArray(value))
    return value.map(copyFormValue); if (value instanceof Date)
    return new Date(value.getTime()); if (value && typeof value === 'object')
    return Object.fromEntries(Object.entries(value).map(([key, child]) => [key, copyFormValue(child)])); return value; }
export function equalFormValue(a, b) { if (Object.is(a, b))
    return true; if (a instanceof Date && b instanceof Date)
    return a.getTime() === b.getTime(); if (!a || !b || typeof a !== 'object' || typeof b !== 'object' || Array.isArray(a) !== Array.isArray(b))
    return false; const keys = Object.keys(a); return keys.length === Object.keys(b).length && keys.every(key => Object.prototype.hasOwnProperty.call(b, key) && equalFormValue(a[key], b[key])); }
/** Structural adapter: Zod stays an optional application dependency. */
export function zodAdapter(schema, options) {
    const isRequired = typeof options === 'function' ? options : options?.isRequired;
    return { isRequired, async validate(model) { const result = await schema.safeParseAsync(model); return result.success ? [] : (result.error?.issues ?? []).map(issue => ({ path: issue.path.map(String), message: issue.message })); } };
}
