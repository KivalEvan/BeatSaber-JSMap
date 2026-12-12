import { LANE_SIZE } from '../misc/remaps.ts';

/**
 * Convert grid lane size units to Unity units.
 *
 * @example
 * ```ts
 * import { gridToUnityUnit } from '@kvl/bsmap';
 * gridToUnityUnit(2); // 1.2
 * ```
 */
export function gridToUnityUnit(value: number): number {
   return value * LANE_SIZE;
}

/**
 * Convert Unity units to grid lane size units.
 *
 * @example
 * ```ts
 * import { unityToGridUnit } from '@kvl/bsmap';
 * unityToGridUnit(1.2); // 2
 * ```
 */
export function unityToGridUnit(value: number): number {
   return value / LANE_SIZE;
}
