import type { IGridObject } from './gridObject.ts';

/**
 * Schema for v3 `Waypoint`.
 */
export interface IWaypoint extends IGridObject {
   /**
    * Offset direction of waypoint.
    * ```ts
    * 4 | 0 | 5
    * 2 | 9 | 3
    * 6 | 1 | 7
    * ```
    *
    * The grid represents the offset direction from the center. `9` selects no offset.
    *
    * **Type:** `i32` ({@linkcode [schema].OffsetDirection | OffsetDirection})
    */
   d?: 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 9;
}
