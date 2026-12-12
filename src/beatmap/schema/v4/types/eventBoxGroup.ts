import type { IEventBox } from './eventBox.ts';
import type { IItem } from './item.ts';

/**
 * A group of event boxes applied to one environment group.
 */
export interface IEventBoxGroup extends IItem {
   /**
    * Selects the event box and event data tables.
    *
    * ```ts
    * 0 -> None
    * 1 -> Color
    * 2 -> Rotation
    * 3 -> Translation
    * 4 -> Float FX
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].EventBoxType | EventBoxType})
    */
   t?: 0 | 1 | 2 | 3 | 4;
   /**
    * Environment group ID.
    *
    * **Type:** `i32`
    */
   g?: number;
   /**
    * Start beat shared by the event boxes.
    *
    * **Type:** `f32`
    */
   b?: number;
   /** Boxes applied to this group. */
   e?: IEventBox[];
}
