import { zhCN } from './locales/zh-CN.js';
import { enUS } from './locales/en-US.js';
import { zhTW } from './locales/zh-TW.js';
export { zhCN, enUS, zhTW };
export type UiLocaleName = 'zh-CN' | 'en-US' | 'zh-TW';
export type UiMessageKey = keyof typeof zhCN.messages;
export type UiLocaleMessages = {
    readonly [K in UiMessageKey]: string;
};
export type UiLocale = {
    readonly name: string;
    readonly messages: UiLocaleMessages;
};
export type UiLocaleOverride = {
    readonly name?: string;
    readonly messages?: Partial<UiLocaleMessages>;
};
export type UiLocaleInput = UiLocaleName | UiLocaleOverride;
export type UiLocaleParams = Readonly<Record<string, string | number>>;
export type UiTranslate = (key: UiMessageKey, params?: UiLocaleParams) => string;
/** Pure, synchronous resolution gives the main and background threads the same first screen. */
export declare function resolveLocale(input?: UiLocaleInput, parent?: UiLocale): UiLocale;
export declare function translate(locale: UiLocale, key: UiMessageKey, params?: UiLocaleParams): string;
export declare function localeDate(locale: UiLocale, stamp: number, kind?: 'day' | 'month' | 'year', shortYear?: boolean): string;
/** Send only a browser element's own labels across the native element protocol. */
export declare function localeScope(locale: UiLocale, prefix: string): UiLocaleOverride;
