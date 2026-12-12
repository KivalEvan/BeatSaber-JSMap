import { getLogger } from '../../../logger.ts';
import type { IWrapAudioData } from '../../schema/wrapper/types/audioData.ts';

function tag(name: string): string[] {
   return ['convert', 'toV2Audio', name];
}

/**
 * Set the audio wrapper version to v2 in place.
 * @example
 * ```ts
 * import { toV2AudioData, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createAudioData({ version: 4, frequency: 44100 });
 * toV2AudioData(data);
 * console.log(data.frequency); // 44100
 * ```
 *
 * The wrapper is updated in place. The v2 format may omit newer audio data.
 */
export function toV2AudioData<T extends IWrapAudioData>(
   data: T,
   fromVersion = data.version,
): T {
   const logger = getLogger();

   logger?.tWarn(tag('main'), 'Converting to beatmap v2 may lose certain data!');

   switch (fromVersion) {
      case 1:
      case 2:
      case 3:
      case 4:
         data.version = 2;
         break;
      default:
         logger?.tWarn(
            tag('main'),
            'Unknown version: version not supported; misinput? Returning original data.',
         );
   }

   return data;
}
