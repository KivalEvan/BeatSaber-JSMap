import type { IObject } from './object.ts';
import type { IItem } from './item.ts';

/**
 * A v4 event box. The parent group's type selects the box and event tables.
 */
export interface IEventBox extends IItem {
   /**
    * Zero-based index into the event box data table.
    *
    * **Type:** `i32`
    */
   e?: number;
   /**
    * Zero-based index into `indexFilters`.
    *
    * **Type:** `i32`
    */
   f?: number;
   /**
    * Events with offsets relative to the group beat and indices into the
    * event data table.
    *
    * **Type:** `IObject[]`
    */
   l?: IObject[];
}
