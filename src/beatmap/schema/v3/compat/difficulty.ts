import { getLogger } from '../../../../logger.ts';
import type { ICompatibilityOptions } from '../../../mapping/types/compatibility.ts';
import type { IWrapBeatmap } from '../../wrapper/types/beatmap.ts';
import {
   hasMappingExtensionsArc,
   hasMappingExtensionsBombNote,
   hasMappingExtensionsChain,
   hasMappingExtensionsNote,
   hasMappingExtensionsObstacleV3,
} from '../../../helpers/modded/has.ts';
import { tag } from './_common.ts';

/**
 * Checks if beatmap data is compatible with v3 `Difficulty` schema.
 *
 * @throws {Error} If `options.throwOn.mappingExtensions` is enabled and the beatmap uses
 * Mapping Extensions values.
 * @throws {Error} If `options.throwOn.incompatibleObject` is enabled and the beatmap has
 * NJS events.
 */
export function compatDifficulty<T extends IWrapBeatmap>(
   bm: T,
   options: ICompatibilityOptions,
) {
   const logger = getLogger();

   const hasME = bm.difficulty.colorNotes.some(hasMappingExtensionsNote) ||
      bm.difficulty.bombNotes.some(hasMappingExtensionsBombNote) ||
      bm.difficulty.arcs.some(hasMappingExtensionsArc) ||
      bm.difficulty.chains.some(hasMappingExtensionsChain) ||
      bm.difficulty.obstacles.some(hasMappingExtensionsObstacleV3);

   if (hasME) {
      if (options.throwOn.mappingExtensions) {
         throw new Error('Beatmap contain Mapping Extensions value');
      } else {
         logger?.tWarn(
            tag('compatDifficulty'),
            'Beatmap contain Mapping Extensions value and require Mapping Extensions mod to function!',
         );
      }
   }

   const hasIncompat = !!bm.difficulty.njsEvents.length;

   if (hasIncompat) {
      if (options.throwOn.incompatibleObject) {
         throw new Error('Beatmap is not compatible with v3');
      } else {
         logger?.tWarn(
            tag('compatDifficulty'),
            'Beatmap is not compatible with v3, certain data may be lost!',
         );
      }
   }
}
