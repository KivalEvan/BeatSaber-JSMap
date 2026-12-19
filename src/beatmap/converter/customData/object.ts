import type { ICustomDataNote } from '../../schema/wrapper/types/custom/note.ts';
import type { ICustomDataObstacle } from '../../schema/wrapper/types/custom/obstacle.ts';
import { deepCopy } from '../../../utils/misc/json.ts';
import { animationV3Names, objectKeys } from './_helpers.ts';

type ObjectCustomData = ICustomDataNote & ICustomDataObstacle;

const animationKeys = /* @__PURE__ */ Object.entries(animationV3Names);

/**
 * Copy note, bomb or obstacle custom data for a v2 or v3 difficulty.
 * Use v3 fields for Heck edits, then convert the result back to the
 * source version before saving.
 * The copy owns its nested arrays. Unmapped keys such as `_fake` and
 * `_cutDirection` stay in custom data. This never moves objects or changes
 * their vanilla fields, the wrapper version, or events.
 *
 * @throws {RangeError} If `version` is neither 2 nor 3.
 * @throws {Error} If both spellings of a mapped field have values.
 *
 * @example
 * ```ts
 * import { convertObjectCustomData } from '@kvl/bsmap';
 *
 * const data = convertObjectCustomData({ _track: 'left' }, 3);
 * data.track = 'right';
 * convertObjectCustomData(data, 2)._track; // 'right'
 * ```
 */
export function convertObjectCustomData(
   data: ObjectCustomData,
   version: number,
): ObjectCustomData {
   if (version !== 2 && version !== 3) {
      throw new RangeError('Expected difficulty version 2 or 3.');
   }
   /** @throws {Error} If both the source and destination fields have values. */
   function move(object: object, v2: string, v3: string, invert = false) {
      const fields = object as Record<string, unknown>;
      const from = version === 2 ? v3 : v2;
      const to = version === 2 ? v2 : v3;
      const value = fields[from];
      if (value !== undefined && fields[to] !== undefined) {
         throw new Error(`Resolve both ${v2} and ${v3} before converting custom data.`);
      }
      if (value !== undefined) fields[to] = invert && typeof value === 'boolean' ? !value : value;
      delete fields[from];
   }

   const result = deepCopy(data);
   for (const [v2, v3] of objectKeys) move(result, v2, v3);
   move(result, '_disableSpawnEffect', 'spawnEffect', true);
   move(result, '_interactable', 'uninteractable', true);
   move(result, '_animation', 'animation');
   const animation = result._animation ?? result.animation;
   if (animation) {
      for (const [v2, v3] of animationKeys) move(animation, v2, v3);
   }
   return result;
}
