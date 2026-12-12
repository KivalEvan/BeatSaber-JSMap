import type { NoteColor } from '../../shared/types/constants.ts';
import type { IGridObject } from './gridObject.ts';

/**
 * Shared fields for v3 arcs and chains.
 */
export interface IBaseSlider extends IGridObject {
   /**
    * Color type of the arc or chain.
    * ```ts
    * 0 -> Red
    * 1 -> Blue
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].NoteColor | NoteColor})
    */
   c?: NoteColor;
   /**
    * Head cut direction of the arc or chain.
    * ```ts
    * 4 | 0 | 5
    * 2 | 8 | 3
    * 6 | 1 | 7
    * ```
    *
    * Grid represents cut direction from center.
    *
    * **WARNING:** Dot-directional is not recommended, assumes down-directional.
    *
    * **Type:** `i32` ({@linkcode [schema].NoteDirection | NoteDirection})
    */
   d?: number;
   /**
    * Tail time in beats.
    *
    * **Type:** `f32`
    */
   tb?: number;
   /**
    * Tail position X of the arc or chain.
    * ```ts
    * 0 -> Outer Left
    * 1 -> Middle Left
    * 2 -> Middle Right
    * 3 -> Outer Right
    * ```
    *
    * **RANGE:** `none`
    *
    * **Type:** `i32` ({@linkcode [schema].PosX | PosX})
    */
   tx?: number;
   /**
    * Tail position Y of the arc or chain.
    * ```ts
    * 0 -> Bottom row
    * 1 -> Middle row
    * 2 -> Top row
    * ```
    *
    * **RANGE:** `0-2`
    *
    * **Type:** `i32` ({@linkcode [schema].PosY | PosY})
    */
   ty?: number;
}
