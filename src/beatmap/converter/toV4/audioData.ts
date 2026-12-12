import { getLogger } from '../../../logger.ts';
import type { IWrapAudioData } from '../../schema/wrapper/types/audioData.ts';

function tag(name: string): string[] {
   return ['convert', 'toV4Audio', name];
}

/**
 * Set the audio wrapper version to v4 in place.
 * @example
 * ```ts
 * import { toV4AudioData, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createAudioData({ version: 2, frequency: 44100 });
 * toV4AudioData(data);
 * console.log(data.frequency); // 44100
 * ```
 *
 * Serialization to v4 omits data that the format cannot represent.
 */
export function toV4AudioData<T extends IWrapAudioData>(
   data: T,
   fromVersion = data.version,
): T {
   const logger = getLogger();

   logger?.tWarn(tag('main'), 'Converting to beatmap v4 may lose certain data!');

   switch (fromVersion) {
      case 1:
      case 2:
      case 3:
      case 4:
         data.version = 4;
         break;
      default:
         logger?.tWarn(
            tag('main'),
            'Unknown version: version not supported; misinput? Returning original data.',
         );
   }

   return data;
}
