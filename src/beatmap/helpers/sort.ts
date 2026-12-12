import type { INote } from '../schema/v2/types/note.ts';
import type { IBaseObject as IV2BaseObject } from '../schema/v2/types/object.ts';
import type { IBaseObject as IV3BaseObject } from '../schema/v3/types/baseObject.ts';
import type { IGridObject } from '../schema/v3/types/gridObject.ts';
import type { IWrapBaseObject } from '../schema/wrapper/types/baseObject.ts';
import type { IWrapGridObject } from '../schema/wrapper/types/gridObject.ts';
import { LINE_COUNT } from '../misc/remaps.ts';

function compareNotePositions(
   ax: number,
   ay: number,
   a: unknown,
   bx: number,
   by: number,
   b: unknown,
): number {
   const aPosition = Array.isArray(a) ? a : undefined;
   const bPosition = Array.isArray(b) ? b : undefined;
   // Noodle coordinates use a centered X axis and the same Y axis as the lane grid.
   return (aPosition?.[0] ?? ax - LINE_COUNT / 2) - (bPosition?.[0] ?? bx - LINE_COUNT / 2) ||
      (aPosition?.[1] ?? ay) - (bPosition?.[1] ?? by);
}

/**
 * Sort wrapper objects by beat in ascending order. Use as an array comparator.
 *
 * @example
 * ```ts
 * import { sortObjectFn, wrapper } from '@kvl/bsmap';
 *
 * const notes = [wrapper.createColorNote({ time: 2 }), wrapper.createColorNote({ time: 1 })];
 * notes.sort(sortObjectFn);
 * notes.map((note) => note.time); // [1, 2]
 * ```
 */
export function sortObjectFn<T extends Pick<IWrapBaseObject, 'time'>>(a: T, b: T): number {
   return a.time - b.time;
}

/**
 * Sort wrapper grid objects by beat, then X and Y. Noodle coordinates take
 * precedence over grid positions. Pass this comparator to `Array.sort`.
 *
 * @example
 * ```ts
 * import { sortNoteFn, wrapper } from '@kvl/bsmap';
 *
 * const notes = [
 *    wrapper.createColorNote({ time: 1, posX: 2, posY: 0 }),
 *    wrapper.createColorNote({ time: 1, posX: 0, posY: 0 }),
 * ];
 * notes.sort(sortNoteFn);
 * notes.map((note) => note.posX); // [0, 2]
 * ```
 */
export function sortNoteFn<
   T extends Pick<IWrapGridObject, 'time' | 'posX' | 'posY' | 'customData'>,
>(a: T, b: T): number {
   const timeDifference = a.time - b.time;
   if (timeDifference) return timeDifference;
   const aPosition = Array.isArray(a.customData.coordinates)
      ? a.customData.coordinates
      : a.customData._position;
   const bPosition = Array.isArray(b.customData.coordinates)
      ? b.customData.coordinates
      : b.customData._position;
   return compareNotePositions(a.posX, a.posY, aPosition, b.posX, b.posY, bPosition);
}

/**
 * Sort v1 or v2 objects by `_time` in ascending order.
 *
 * @example
 * ```ts
 * import { sortV2ObjectFn, type v2 } from '@kvl/bsmap';
 *
 * const events: v2.IEvent[] = [{ _time: 2, _type: 0 }, { _time: 1, _type: 1 }];
 * events.sort(sortV2ObjectFn);
 * events.map((event) => event._time); // [1, 2]
 * ```
 */
export function sortV2ObjectFn<T extends Pick<IV2BaseObject, '_time'>>(a: T, b: T): number {
   return a._time! - b._time!;
}

/**
 * Sort v1 or v2 notes by beat, then X and Y. Noodle `_position` takes
 * precedence over grid positions. Missing values default to zero.
 *
 * @example
 * ```ts
 * import { sortV2NoteFn, type v2 } from '@kvl/bsmap';
 *
 * const notes: v2.INote[] = [
 *    { _time: 2, _lineIndex: 1, _lineLayer: 0, _type: 0, _cutDirection: 1 },
 *    { _time: 1, _lineIndex: 0, _lineLayer: 0, _type: 1, _cutDirection: 1 },
 * ];
 * notes.sort(sortV2NoteFn);
 * notes.map((note) => note._time); // [1, 2]
 * ```
 */
export function sortV2NoteFn<
   T extends Pick<INote, '_time' | '_lineIndex' | '_lineLayer' | '_customData'>,
>(a: T, b: T): number {
   return (a._time ?? 0) - (b._time ?? 0) || compareNotePositions(
      a._lineIndex ?? 0,
      a._lineLayer ?? 0,
      a._customData?._position,
      b._lineIndex ?? 0,
      b._lineLayer ?? 0,
      b._customData?._position,
   );
}

/**
 * Sort v3 objects by `b` in ascending order.
 *
 * @example
 * ```ts
 * import { sortV3ObjectFn, type v3 } from '@kvl/bsmap';
 *
 * const events: v3.IBPMEvent[] = [{ b: 2, m: 150 }, { b: 1, m: 120 }];
 * events.sort(sortV3ObjectFn);
 * events.map((event) => event.b); // [1, 2]
 * ```
 */
export function sortV3ObjectFn<T extends Pick<IV3BaseObject, 'b'>>(a: T, b: T): number {
   return a.b! - b.b!;
}

/**
 * Sort v3 grid objects by beat, then X and Y. Noodle `coordinates` take
 * precedence over grid positions. Missing values default to zero.
 *
 * @example
 * ```ts
 * import { sortV3NoteFn, type v3 } from '@kvl/bsmap';
 *
 * const notes: v3.IColorNote[] = [
 *    { b: 2, x: 1, y: 0, c: 0, d: 1 },
 *    { b: 1, x: 0, y: 0, c: 1, d: 1 },
 * ];
 * notes.sort(sortV3NoteFn);
 * notes.map((note) => note.b); // [1, 2]
 * ```
 */
export function sortV3NoteFn<
   T extends Pick<IGridObject, 'b' | 'x' | 'y' | 'customData'>,
>(a: T, b: T): number {
   return (a.b ?? 0) - (b.b ?? 0) || compareNotePositions(
      a.x ?? 0,
      a.y ?? 0,
      a.customData?.coordinates,
      b.x ?? 0,
      b.y ?? 0,
      b.customData?.coordinates,
   );
}
