import { round } from '../../../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import type { IInfo } from '../types/info.ts';
import { cleanCustomData, deepClean } from '../../../helpers/optimize.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';

/**
 * Optimize v2 `Info` schema data.
 *
 * @throws {Error} If `options.throwNullish` is enabled and cleanup finds an unexpected
 * `null` value, `undefined` array element, or array hole in a color scheme or custom data.
 */
export function optimizeInfo(
   // deno-lint-ignore no-explicit-any
   data: Record<string, any> | IInfo,
   options: IOptimizeOptions,
) {
   if (options.floatTrim) {
      data._beatsPerMinute = round(data._beatsPerMinute, options.floatTrim);
      data._previewDuration = round(data._previewDuration, options.floatTrim);
      data._previewStartTime = round(data._previewStartTime, options.floatTrim);
      data._shuffle = round(data._shuffle, options.floatTrim);
      data._shufflePeriod = round(data._shufflePeriod, options.floatTrim);
      data._songTimeOffset = round(data._songTimeOffset, options.floatTrim);
   }

   if (options.stringTrim) {
      data._levelAuthorName = data._levelAuthorName.trim();
      data._songAuthorName = data._songAuthorName.trim();
      data._songName = data._songName.trim();
      data._songSubName = data._songSubName.trim();
   }

   for (let it = 0; it < (data._colorSchemes?.length ?? 0); it++) {
      const cs = data._colorSchemes[it];
      deepClean(cs.colorScheme, `info._colorSchemes[${it}].colorScheme`, options);
   }

   for (let i1 = 0; i1 < data._difficultyBeatmapSets!.length; i1++) {
      const set = data._difficultyBeatmapSets[i1];
      for (let i2 = 0; i2 < set._difficultyBeatmaps!.length; i2++) {
         const diff = set._difficultyBeatmaps[i2];
         if (options.floatTrim) {
            diff._noteJumpMovementSpeed = round(diff._noteJumpMovementSpeed, options.floatTrim);
            diff._noteJumpStartBeatOffset = round(diff._noteJumpStartBeatOffset, options.floatTrim);
         }
         cleanCustomData(
            diff._customData!,
            `info._difficultyBeatmapSets[${i1}]._difficultyBeatmaps[${i2}]._customData`,
            options,
         );
         if (isEmpty(diff._customData!)) {
            delete diff._customData;
         }
      }
      if (set._customData) {
         cleanCustomData(
            set._customData!,
            `info._difficultyBeatmapSets[${i1}]._customData`,
            options,
         );
         if (isEmpty(set._customData!)) {
            delete set._customData;
         }
      }
   }

   cleanCustomData(data._customData!, 'info._customData', options);
   if (isEmpty(data._customData!)) {
      delete data._customData;
   }
}
