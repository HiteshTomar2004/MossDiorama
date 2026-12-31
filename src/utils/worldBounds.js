// Shared by the playable meadow, navigation targets and the inner cloud edge.
export const PLAY_RADIUS = 141

export function boundaryScale(x, z) {
  const distance = Math.hypot(x, z)
  return distance > PLAY_RADIUS ? PLAY_RADIUS / distance : 1
}
