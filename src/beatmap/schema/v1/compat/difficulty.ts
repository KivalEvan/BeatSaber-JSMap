import { getLogger } from '../../../../logger.ts';
import type { ICompatibilityOptions } from '../../../mapping/types/compatibility.ts';
import type { IWrapBeatmap } from '../../wrapper/types/beatmap.ts';
import {
   hasMappingExtensionsBombNote,
   hasMappingExtensionsNote,
   hasMappingExtensionsObstacleV2,
   hasMappingExtensionsRotationV2,
} from '../../../helpers/modded/has.ts';
import { tag } from './_common.ts';

/**
 * Checks if beatmap data is compatible with v1 `Difficulty` schema.
 *
 * @throws {Error} If `options.throwOn.mappingExtensions` is enabled and the beatmap uses
 * Mapping Extensions values.
 * @throws {Error} If `options.throwOn.incompatibleObject` is enabled and the beatmap has
 * BPM or NJS events, arcs, chains, waypoints, event box groups, or event type keywords.
 */
export function compatDifficulty<T extends IWrapBeatmap>(
   bm: T,
   options: ICompatibilityOptions,
) {
   const logger = getLogger();

   const hasME = bm.difficulty.colorNotes.some(hasMappingExtensionsNote) ||
      bm.difficulty.bombNotes.some(hasMappingExtensionsBombNote) ||
      bm.difficulty.obstacles.some(hasMappingExtensionsObstacleV2) ||
      bm.difficulty.rotationEvents.some(hasMappingExtensionsRotationV2);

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

   const hasIncompat = !!bm.difficulty.bpmEvents.length ||
      !!bm.difficulty.arcs.length ||
      !!bm.difficulty.chains.length ||
      !!bm.difficulty.njsEvents.length ||
      !!bm.lightshow.waypoints.length ||
      !!bm.lightshow.lightColorEventBoxGroups.length ||
      !!bm.lightshow.lightRotationEventBoxGroups.length ||
      !!bm.lightshow.lightTranslationEventBoxGroups.length ||
      !!bm.lightshow.fxEventBoxGroups.length ||
      !!bm.lightshow.basicEventTypesWithKeywords.list.length;

   if (hasIncompat) {
      if (options.throwOn.incompatibleObject) {
         throw new Error('Beatmap is not compatible with v1');
      } else {
         logger?.tWarn(
            tag('compatDifficulty'),
            'Beatmap is not compatible with v1, certain data may be lost!',
         );
      }
   }
}
