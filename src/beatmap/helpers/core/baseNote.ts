import { NoteColor, NoteDirection } from '../../schema/shared/types/constants.ts';
import type { IWrapBaseNote } from '../../schema/wrapper/types/baseNote.ts';
import { cycle } from '../../../utils/misc/iterator.ts';
import { NoteDirectionAngle } from '../../misc/remaps.ts';

/**
 * Check if note color is red.
 *
 * @example
 * ```ts
 * import { isRedNoteColor, NoteColor, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ color: NoteColor.RED });
 * isRedNoteColor(note.color); // true
 * ```
 */
export function isRedNoteColor(color: number): boolean {
   return color === NoteColor.RED;
}
/**
 * Check if note color is blue.
 *
 * @example
 * ```ts
 * import { isBlueNoteColor, NoteColor, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ color: NoteColor.BLUE });
 * isBlueNoteColor(note.color); // true
 * ```
 */
export function isBlueNoteColor(color: number): boolean {
   return color === NoteColor.BLUE;
}
/**
 * Check if note color is not set (-1).
 *
 * @example
 * ```ts
 * import { isUnsetNoteColor, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createBombNote();
 * isUnsetNoteColor(note.color); // true
 * ```
 */
export function isUnsetNoteColor(color: number): boolean {
   return color === NoteColor.NONE;
}

/**
 * Compare two notes and return if they would form a double.
 *
 * @example
 * ```ts
 * import { isDouble, NoteColor, wrapper } from '@kvl/bsmap';
 *
 * const left = wrapper.createColorNote({ time: 8, color: NoteColor.RED });
 * const right = wrapper.createColorNote({ time: 8, color: NoteColor.BLUE });
 * isDouble(left, right); // true
 * ```
 */
export function isDouble<T extends Pick<IWrapBaseNote, 'time' | 'color'>>(
   object: T,
   compareTo: T,
   tolerance = 0.01,
): boolean {
   return (
      compareTo.time > object.time - tolerance &&
      compareTo.time < object.time + tolerance &&
      object.color !== compareTo.color
   );
}

/**
 * Get standardised note angle.
 *
 * @example
 * ```ts
 * import { resolveNoteAngle, NoteDirection, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ direction: NoteDirection.UP });
 * resolveNoteAngle(note.direction); // 180
 * ```
 */
export function resolveNoteAngle(direction: number): number {
   return NoteDirectionAngle[direction as keyof typeof NoteDirectionAngle] ?? 0;
}

/**
 * Mirror note color.
 *
 * @example
 * ```ts
 * import { mirrorNoteColor, NoteColor, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ color: NoteColor.RED });
 * mirrorNoteColor(note.color); // NoteColor.BLUE
 * ```
 */
export function mirrorNoteColor(color: NoteColor): NoteColor {
   return cycle([NoteColor.RED, NoteColor.BLUE], color);
}

/**
 * Mirror note direction horizontally.
 *
 * @example
 * ```ts
 * import { mirrorNoteDirectionHorizontally, NoteDirection, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ direction: NoteDirection.LEFT });
 * mirrorNoteDirectionHorizontally(note.direction); // NoteDirection.RIGHT
 * ```
 */
export function mirrorNoteDirectionHorizontally(
   direction: number,
): number {
   switch (direction) {
      case NoteDirection.UP_LEFT:
      case NoteDirection.LEFT:
      case NoteDirection.DOWN_LEFT: {
         return direction + 1;
      }
      case NoteDirection.UP_RIGHT:
      case NoteDirection.RIGHT:
      case NoteDirection.DOWN_RIGHT: {
         return direction - 1;
      }
      default: {
         return direction;
      }
   }
}
/**
 * Mirror note direction vertically.
 *
 * @example
 * ```ts
 * import { mirrorNoteDirectionVertically, NoteDirection, wrapper } from '@kvl/bsmap';
 *
 * const note = wrapper.createColorNote({ direction: NoteDirection.UP });
 * mirrorNoteDirectionVertically(note.direction); // NoteDirection.DOWN
 * ```
 */
export function mirrorNoteDirectionVertically(
   direction: number,
): number {
   switch (direction) {
      case NoteDirection.UP_LEFT:
      case NoteDirection.UP_RIGHT: {
         return direction + 2;
      }
      case NoteDirection.UP: {
         return direction + 1;
      }
      case NoteDirection.DOWN: {
         return direction - 1;
      }
      case NoteDirection.DOWN_LEFT:
      case NoteDirection.DOWN_RIGHT: {
         return direction - 2;
      }
      default: {
         return direction;
      }
   }
}
