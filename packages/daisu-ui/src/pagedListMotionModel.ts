/** 纯数学/手势判定；由 MTS shared runtime 与离线测试共同使用。 */
export function pagedListPullOffset(distance: number, damping: number, maximum: number) {
  return Math.sign(distance) * maximum * (1 - Math.exp(-Math.abs(distance) * damping / maximum));
}
export function pagedListReboundProgress(progress: number, easing: 'spring' | 'ease-out' | 'linear') {
  const p = Math.max(0, Math.min(1, progress));
  if (p === 1 || easing === 'linear') return p;
  if (easing === 'ease-out') return 1 - (1 - p) ** 3;
  return (1 - (1 + 8 * p) * Math.exp(-8 * p)) / (1 - 9 * Math.exp(-8));
}
export function pagedListCanClaim(axis: number, cross: number, position: number, content: number, viewport: number,
  refresh: boolean, bounce: boolean, sides: 'upper' | 'lower' | 'both' | 'none', alwaysBouncing = true) {
  if (content > 0 && viewport > 0 && content <= viewport && !alwaysBouncing) bounce = false;
  if (Math.abs(axis) < 4 || Math.abs(axis) <= Math.abs(cross)) return false;
  const upper = position <= 1 && axis > 0;
  const lower = content > 0 && viewport > 0 && position >= Math.max(0, content - viewport) - 1 && axis < 0;
  return upper && (refresh || bounce && (sides === 'upper' || sides === 'both'))
    || lower && bounce && (sides === 'lower' || sides === 'both');
}
/** 速度单位为px/ms；从初速度积分，避免把每帧衰减后的速度重复积分。 */
export function pagedListFlingOffset(from: number, velocity: number, elapsed: number, maximum: number) {
  const position = from + velocity * (Math.pow(.98, Math.max(0, elapsed)) - 1) / Math.log(.98);
  return Math.max(-maximum, Math.min(maximum, position));
}
