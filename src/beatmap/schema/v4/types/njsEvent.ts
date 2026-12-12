import type { EaseType } from '../../shared/types/constants.ts';
import type { IItem } from './item.ts';

/**
 * Note jump speed event data for v4.1 beatmaps.
 */
export interface INJSEvent extends IItem {
   /**
    * Difference from the base note jump speed in Info.dat.
    *
    * **Type:** `f32`
    */
   d?: number;
   /**
    * Use the previous note jump speed event value when set to `1`.
    *
    * **Type:** `i32`
    */
   p?: 0 | 1;
   /**
    * Easing value.
    *
    * **Type:** `i32` ({@linkcode [schema].EaseType | EaseType})
    */
   e?: EaseType;
}
