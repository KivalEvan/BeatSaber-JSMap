import type { IWrapBaseNote } from './baseNote.ts';

/**
 * Shared wrapper attributes for arcs and chains.
 */
export interface IWrapBaseSlider extends IWrapBaseNote {
   /**
    * Tail beat time of the arc or chain.
    *
    * **Type:** `f32`
    */
   tailTime: number;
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
    * **Type:** `i32` (base-grid positions: {@linkcode [schema].PosX | PosX})
    */
   tailPosX: number;
   /**
    * Tail position Y of the arc or chain.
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
   tailPosY: number;
   /**
    * Tail lane rotation of the arc or chain.
    *
    * **Type:** `f32`
    */
   tailLaneRotation: number;
}
