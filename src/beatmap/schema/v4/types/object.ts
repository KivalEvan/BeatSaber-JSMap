import type { IItem } from './item.ts';

/**
 * A v4 object with a beat and an index into its collection's data table.
 */
export interface IObject extends IItem {
   /**
    * Beat of the object. Event box children use a beat offset from their group.
    *
    * **Type:** `f32`
    */
   b?: number;
   /**
    * Zero-based index into the data table for this collection.
    *
    * **Type:** `i32`
    */
   i?: number;
}

/**
 * A v4 object with a lane rotation.
 */
export interface IObjectLane extends IObject {
   /**
    * Spawn rotation relative to the player, in degrees.
    *
    * **Type:** `i32`
    */
   r?: number;
}

/**
 * A v4 chain instance. Its head uses `colorNotesData`. Its tail and slice
 * settings use `chainsData`.
 */
export interface IObjectChain extends IItem {
   /**
    * Head beat.
    *
    * **Type:** `f32`
    */
   hb?: number;
   /**
    * Head lane rotation in degrees.
    *
    * **Type:** `i32`
    */
   hr?: number;
   /**
    * Tail beat.
    *
    * **Type:** `f32`
    */
   tb?: number;
   /**
    * Tail lane rotation in degrees.
    *
    * **Type:** `i32`
    */
   tr?: number;
   /**
    * Zero-based index of the head in `colorNotesData`.
    *
    * **Type:** `i32`
    */
   i?: number;
   /**
    * Zero-based index of the tail data in `chainsData`.
    *
    * **Type:** `i32`
    */
   ci?: number;
}

/**
 * A v4 arc instance. Its endpoints use `colorNotesData` and its curve uses
 * `arcsData`.
 */
export interface IObjectArc extends IItem {
   /**
    * Head beat.
    *
    * **Type:** `f32`
    */
   hb?: number;
   /**
    * Zero-based index of the head in `colorNotesData`.
    *
    * **Type:** `i32`
    */
   hi?: number;
   /**
    * Head lane rotation in degrees.
    *
    * **Type:** `i32`
    */
   hr?: number;
   /**
    * Tail beat.
    *
    * **Type:** `f32`
    */
   tb?: number;
   /**
    * Zero-based index of the tail in `colorNotesData`.
    *
    * **Type:** `i32`
    */
   ti?: number;
   /**
    * Tail lane rotation in degrees.
    *
    * **Type:** `i32`
    */
   tr?: number;
   /**
    * Zero-based index of the curve data in `arcsData`.
    *
    * **Type:** `i32`
    */
   ai?: number;
}
