import { getLogger } from '../../../../logger.ts';
import type { ICompatibilityOptions } from '../../../mapping/types/compatibility.ts';
import type { IWrapInfo } from '../../wrapper/types/info.ts';
import { tag } from './_common.ts';

/**
 * Check if beatmap info is compatible with v4 `Info` schema.
 *
 * @throws {Error} If `options.throwOn.incompatibleObject` is enabled and the info has
 * a shuffle period other than 0.5, nonzero shuffle, or a nonzero audio offset.
 */
export function compatInfo<T extends IWrapInfo>(info: T, options: ICompatibilityOptions) {
   const logger = getLogger();

   const hasIncompat = info.audio.shufflePeriod !== 0.5 ||
      info.audio.shuffle !== 0 ||
      info.audio.audioOffset !== 0;

   if (hasIncompat) {
      if (options.throwOn.incompatibleObject) {
         throw new Error('Info is not compatible with v4');
      } else {
         logger?.tWarn(
            tag('compatInfo'),
            'Info is not compatible with v4, certain data may be lost!',
         );
      }
   }
}
