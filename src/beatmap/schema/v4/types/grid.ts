import type { IItem } from './item.ts';

/**
 * Base schema for v4 `Grid`.
 */
export interface IGrid extends IItem {
   /**
    * Position X of base note.
    * ```ts
    * 0 -> Outer Left
    * 1 -> Middle Left
    * 2 -> Middle Right
    * 3 -> Outer Right
    * ```
    *
    * **Base grid:** `0-3`
    *
    * **Type:** `i32` (base-grid positions: {@linkcode [schema].PosX | PosX})
    */
   x?: number;
   /**
    * Position Y of base note.
    * ```ts
    * 0 -> Bottom row
    * 1 -> Middle row
    * 2 -> Top row
    * ```
    *
    * **Base grid:** `0-2`
    *
    * **Type:** `i32` (base-grid positions: {@linkcode [schema].PosY | PosY})
    */
   y?: number;
}
