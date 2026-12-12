import type { IWrapArc } from '../../schema/wrapper/types/arc.ts';
import { lowestDifferenceMod, nearEqual } from '../../../utils/math/helpers.ts';
import { cycle } from '../../../utils/misc/iterator.ts';
import { NoteDirection, SliderMidAnchorMode } from '../../schema/shared/types/constants.ts';
import { resolveNoteAngle } from './baseNote.ts';

/**
 * Mirror the arc mid-anchor mode.
 *
 * @example
 * ```ts
 * import { mirrorArcMidAnchor, SliderMidAnchorMode, wrapper } from '@kvl/bsmap';
 *
 * const arc = wrapper.createArc({ midAnchor: SliderMidAnchorMode.CLOCKWISE });
 * mirrorArcMidAnchor(arc.midAnchor); // SliderMidAnchorMode.COUNTER_CLOCKWISE
 * ```
 */
export function mirrorArcMidAnchor(
   midAnchor: SliderMidAnchorMode,
): SliderMidAnchorMode {
   return cycle(
      [SliderMidAnchorMode.CLOCKWISE, SliderMidAnchorMode.COUNTER_CLOCKWISE],
      midAnchor,
   );
}

/**
 * Check whether an arc uses its mid-anchor mode. The head and tail must share
 * a column and have equal cut directions or resolved angles 180 degrees apart.
 * The head must have a directional cut, and the mid-anchor mode must be non-straight.
 * When `tailPosX` is omitted, only the original 180-degree test applies.
 *
 * @example
 * ```ts
 * import { midAnchorCondition, NoteDirection, SliderMidAnchorMode, wrapper } from '@kvl/bsmap';
 *
 * const arc = wrapper.createArc({
 *    midAnchor: SliderMidAnchorMode.CLOCKWISE,
 *    posX: 1,
 *    tailPosX: 1,
 *    direction: NoteDirection.UP,
 *    tailDirection: NoteDirection.DOWN,
 * });
 * midAnchorCondition(arc); // true
 * ```
 */
export function midAnchorCondition(
   arc:
      & Pick<IWrapArc, 'midAnchor' | 'posX' | 'direction' | 'tailDirection'>
      & Partial<Pick<IWrapArc, 'tailPosX'>>,
): boolean {
   if (arc.midAnchor === SliderMidAnchorMode.STRAIGHT || arc.direction === NoteDirection.ANY) {
      return false;
   }
   if (arc.tailPosX !== undefined) {
      if (arc.posX !== arc.tailPosX) return false;
      if (arc.direction === arc.tailDirection) return true;
   }
   return nearEqual(
      lowestDifferenceMod(
         resolveNoteAngle(arc.direction),
         resolveNoteAngle(arc.tailDirection),
         360,
      ),
      180,
   );
}
