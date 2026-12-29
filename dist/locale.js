import { zhCN } from './locales/zh-CN.js';
import { enUS } from './locales/en-US.js';
import { zhTW } from './locales/zh-TW.js';
export { zhCN, enUS, zhTW };
const builtins = { 'zh-CN': zhCN, 'en-US': enUS, 'zh-TW': zhTW };
/** Pure, synchronous resolution gives the main and background threads the same first screen. */
export function resolveLocale(input, parent = zhCN) {
    if (input === undefined)
        return parent;
    if (typeof input === 'string')
        return builtins[input] ?? parent;
    const base = input.name && Object.prototype.hasOwnProperty.call(builtins, input.name) ? builtins[input.name] : parent;
    return { name: input.name ?? base.name, messages: { ...base.messages, ...Object.fromEntries(Object.entries(input.messages ?? {}).filter(([, value]) => typeof value === 'string')) } };
}
export function translate(locale, key, params) {
    const text = locale.messages[key] ?? zhCN.messages[key];
    return text.replace(/\{(\w+)\}/g, (token, name) => params?.[name] === undefined ? token : String(params[name]));
}
export function localeDate(locale, stamp, kind = 'day', shortYear = false) {
    const date = new Date(stamp), month = date.getMonth() + 1;
    return translate(locale, `calendar.${kind}`, { year: shortYear && locale.name !== 'en-US' ? String(date.getFullYear() % 100).padStart(2, '0') : date.getFullYear(), month: shortYear ? String(month).padStart(2, '0') : month, day: shortYear ? String(date.getDate()).padStart(2, '0') : date.getDate(), monthName: translate(locale, `calendar.monthName${month}`) });
}
/** Send only a browser element's own labels across the native element protocol. */
export function localeScope(locale, prefix) {
    return { name: locale.name, messages: Object.fromEntries(Object.entries(locale.messages).filter(([key]) => key.startsWith(prefix))) };
}
