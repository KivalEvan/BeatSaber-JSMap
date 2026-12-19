import { round } from '../../../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import type { IInfo } from '../types/info.ts';
import { cleanCustomData } from '../../../helpers/optimize.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';

/**
 * Optimize v4 `Info` schema data.
 *
 * @throws {Error} If `options.throwNullish` is enabled and custom data cleanup finds
 * an unexpected `null` value, `undefined` array element, or hole in an array.
 */
export function optimizeInfo(data: IInfo, options: IOptimizeOptions) {
   if (options.floatTrim) {
      data.audio.bpm = round(data.audio.bpm, options.floatTrim);
      data.audio.previewDuration = round(data.audio.previewDuration, options.floatTrim);
      data.audio.previewStartTime = round(data.audio.previewStartTime, options.floatTrim);
      data.audio.songDuration = round(data.audio.songDuration, options.floatTrim);
   }

   if (options.stringTrim) {
      data.song.author = data.song.author.trim();
      data.song.title = data.song.title.trim();
      data.song.subTitle = data.song.subTitle.trim();
   }

   for (let i = 0; i < data.difficultyBeatmaps!.length; i++) {
      const diff = data.difficultyBeatmaps[i];
      if (options.floatTrim) {
         diff.noteJumpMovementSpeed = round(diff.noteJumpMovementSpeed, options.floatTrim);
         diff.noteJumpStartBeatOffset = round(diff.noteJumpStartBeatOffset, options.floatTrim);
      }
      if (options.stringTrim) {
         diff.beatmapAuthors.lighters = diff.beatmapAuthors.lighters.map((s) => s.trim());
         diff.beatmapAuthors.mappers = diff.beatmapAuthors.mappers.map((s) => s.trim());
      }

      cleanCustomData(diff.customData!, `info.difficultyBeatmaps[${i}].customData`, options);
      if (isEmpty(diff.customData!)) {
         delete diff.customData;
      }
   }

   cleanCustomData(data.customData!, `info.customData`, options);
   if (isEmpty(data.customData!)) {
      delete data.customData;
   }
}
