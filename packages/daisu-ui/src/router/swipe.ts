export type SwipeDrag = { x: number; y: number; lastX: number; lastTime: number; velocity: number; locked: boolean };

export function shouldFinishBack(distance: number, width: number, velocity: number) {
  return distance >= width * 0.35 || (distance >= 24 && velocity >= 0.55);
}

export function sampleSwipe(state: SwipeDrag, x: number, y: number, now: number) {
  const dx = x - state.x;
  const dy = Math.abs(y - state.y);
  if (!state.locked) {
    if ((dy > 8 && dy >= Math.abs(dx)) || dx < -8) return 'cancel';
    if (dx < 8 || dx <= dy) return;
    state.locked = true;
  }
  state.velocity = (x - state.lastX) / Math.max(1, now - state.lastTime);
  state.lastX = x;
  state.lastTime = now;
  return Math.max(0, dx);
}

export function swipeVelocity(state: SwipeDrag, now: number) {
  return now - state.lastTime < 100 ? state.velocity : 0;
}
