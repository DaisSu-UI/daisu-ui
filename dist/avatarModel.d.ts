export type AvatarSize = 'large' | 'medium' | 'normal' | 'small' | (string & {}) | number;
export declare function avatarMetrics(size?: AvatarSize): {
    dimension: string;
    font: string;
    line: string;
    overlap: string;
};
export declare function avatarVisibleCount(length: number, maxCount?: number): number;
