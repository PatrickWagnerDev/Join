/**
 * Calculates the position for a task dropped between two neighbours.
 * @param previousPosition - Position of the task above, or null at the top.
 * @param nextPosition - Position of the task below, or null at the bottom.
 * @returns The new position.
 */
export function calculatePosition(
  previousPosition: number | null,
  nextPosition: number | null,
): number {
  if (previousPosition === null) return nextPosition === null ? 1 : nextPosition - 1;
  if (nextPosition === null) return previousPosition + 1;
  return (previousPosition + nextPosition) / 2;
}
