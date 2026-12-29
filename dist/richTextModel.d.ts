import type { CSSProperties } from '@lynx-js/types';
import type { RichTextMediaConfig } from './richTextMedia.js';
export type RichTextHeading = {
    id: string;
    level: number;
    text: string;
};
export type RichTextNode = {
    key: number;
    tag: string;
    text?: string;
    attrs: Record<string, string>;
    style: CSSProperties;
    children: RichTextNode[];
    anchor?: string;
    imageIndex?: number;
    src?: string;
    previewSrc?: string;
    media?: RichTextMediaConfig;
};
export type RichTextParseOptions = {
    enableMedia?: boolean;
    baseUrl?: string;
    allowDataImage?: boolean;
    enableAnchor?: boolean;
    tagStyle?: Record<string, string>;
    classStyles?: Record<string, string>;
};
export declare class RichTextParseError extends Error {
    code: string;
    constructor(code: string, message: string);
}
export declare function richTextStyle(value: string): CSSProperties;
export declare function richTextUrl(input: string, options?: RichTextParseOptions, link?: boolean): string;
export declare function richTextPlain(nodes: readonly RichTextNode[]): string;
export declare function parseRichText(content: string, options?: RichTextParseOptions): {
    nodes: RichTextNode[];
    images: RichTextNode[];
    media: RichTextNode[];
    headings: RichTextHeading[];
    text: string;
};
export declare const richBlockTags: Set<string>;
export type RichTextTableCell = {
    node: RichTextNode;
    rowspan: number;
    colspan: number;
};
export declare function richTextTableGrid(table: RichTextNode): {
    grid: RichTextTableCell[][];
    columns: number;
};
