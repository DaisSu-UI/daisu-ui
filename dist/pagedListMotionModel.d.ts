/** 纯数学/手势判定；由 MTS shared runtime 与离线测试共同使用。 */
export declare function pagedListPullOffset(distance: number, damping: number, maximum: number): number;
export declare function pagedListReboundProgress(progress: number, easing: 'spring' | 'ease-out' | 'linear'): number;
export declare function pagedListCanClaim(axis: number, cross: number, position: number, content: number, viewport: number, refresh: boolean, bounce: boolean, sides: 'upper' | 'lower' | 'both' | 'none', alwaysBouncing?: boolean): boolean;
/** 速度单位为px/ms；从初速度积分，避免把每帧衰减后的速度重复积分。 */
export declare function pagedListFlingOffset(from: number, velocity: number, elapsed: number, maximum: number): number;
