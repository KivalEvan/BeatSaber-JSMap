import { getLogger } from '../../../../logger.ts';
import type { ICompatibilityOptions } from '../../../mapping/types/compatibility.ts';
import type { IWrapAudioData } from '../../wrapper/types/audioData.ts';
import { tag } from './_common.ts';

/**
 * Checks if beatmap audio data is compatible with v2 `AudioData` schema.
 *
 * @throws {Error} If `options.throwOn.incompatibleObject` is enabled and the audio data
 * contains LUFS samples.
 */
export function compatAudioData<T extends IWrapAudioData>(
   data: T,
   options: ICompatibilityOptions,
) {
   const logger = getLogger();

   const hasIncompat = !!data.lufsData.length;

   if (hasIncompat) {
      if (options.throwOn.incompatibleObject) {
         throw new Error('Audio data is not compatible with v2');
      } else {
         logger?.tWarn(
            tag('compatAudioData'),
            'Audio data is not compatible with v2, certain data may be lost!',
         );
      }
   }
}
