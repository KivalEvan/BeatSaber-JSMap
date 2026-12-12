import type { NoteColor } from '../../shared/types/constants.ts';
import type { ICustomDataNote } from './custom/note.ts';
import type { IBaseObject } from './object.ts';

/**
 * Schema for v2 `Note`.
 */
export interface INote extends IBaseObject {
   /**
    * Note placement on column.
    * ```ts
    * 0 -> Outer Left
    * 1 -> Middle Left
    * 2 -> Middle Right
    * 3 -> Outer Right
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].PosX | PosX})
    */
   _lineIndex?: number;
   /**
    * Note placement on row.
    * ```ts
    * 0 -> Bottom row
    * 1 -> Middle row
    * 2 -> Top row
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].PosY | PosY})
    */
   _lineLayer?: number;
   /**
    * Type of note.
    * ```ts
    * 0 -> Red note
    * 1 -> Blue note
    * 3 -> Bomb
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].NoteType | NoteType})
    */
   _type?: NoteColor | 3;
   /**
    * Cut direction of note.
    * ```ts
    * 4 | 0 | 5
    * 2 | 8 | 3
    * 6 | 1 | 7
    * ```
    *
    * **Type:** `i32` ({@linkcode [schema].NoteDirection | NoteDirection})
    */
   _cutDirection?: number;
   _customData?: ICustomDataNote;
}
