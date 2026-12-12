import type { ICustomDataNote } from '../../schema/wrapper/types/custom/note.ts';

/**
 * Get direction angle of Noodle Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { getNoodleExtensionsAngleV2 } from '@kvl/bsmap';
 *
 * console.log(getNoodleExtensionsAngleV2({ customData: { _cutDirection: 450 } })); // 90
 * ```
 */
export function getNoodleExtensionsAngleV2<
   T extends { customData: Pick<ICustomDataNote, '_cutDirection'> },
>(data: T): number | null {
   if (data.customData._cutDirection) {
      return data.customData._cutDirection > 0
         ? data.customData._cutDirection % 360
         : 360 + (data.customData._cutDirection % 360);
   }
   return null;
}
