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
 * Pass this to wrapper object array `sort` function as an argument.
 *
 * ```ts
 * data.basicEvents.sort(sortObjectFn);
 * ```
 */
export function sortObjectFn<T extends Pick<IWrapBaseObject, 'time'>>(a: T, b: T): number {
   return a.time - b.time;
}

/**
 * Pass this to wrapper note type array `sort` function as an argument.
 *
 * ```ts
 * data.chains.sort(sortNoteFn);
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
 * Pass this to schema v1 or v2 object array `sort` function as an argument.
 *
 * ```ts
 * data._events.sort(sortV2ObjectFn);
 * ```
 */
export function sortV2ObjectFn<T extends Pick<IV2BaseObject, '_time'>>(a: T, b: T): number {
   return a._time! - b._time!;
}

/**
 * Pass this to schema v1 or v2 note type array `sort` function as an argument.
 *
 * ```ts
 * data._notes.sort(sortV2NoteFn);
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
 * Pass this to schema v3 object array `sort` function as an argument.
 *
 * ```ts
 * data.basicBeatmapEvents.sort(sortV3ObjectFn);
 * ```
 */
export function sortV3ObjectFn<T extends Pick<IV3BaseObject, 'b'>>(a: T, b: T): number {
   return a.b! - b.b!;
}

/**
 * Pass this to schema v3 note type array `sort` function as an argument.
 *
 * ```ts
 * data.arcs.sort(sortV3NoteFn);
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
