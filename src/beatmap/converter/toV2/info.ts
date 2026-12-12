import { getLogger } from '../../../logger.ts';
import type { IWrapInfo } from '../../schema/wrapper/types/info.ts';
import { is360Environment } from '../../helpers/environment.ts';

function tag(name: string): string[] {
   return ['convert', 'toV2Info', name];
}

/**
 * Convert the Info wrapper to v2 in place.
 * @example
 * ```ts
 * import { toV2Info, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createInfo({ version: 4, song: { title: 'Song' } });
 * toV2Info(data);
 * console.log(data.song.title); // Song
 * ```
 *
 * Serialization to v2 omits data that the format cannot represent.
 */
export function toV2Info<T extends IWrapInfo>(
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
         data.environmentBase.normal = data.environmentBase.normal ||
            (data.environmentNames.find((e) => !is360Environment(e))) ||
            'DefaultEnvironment';
         data.environmentBase.allDirections = data.environmentBase.allDirections ||
            (data.environmentNames.find((e) => is360Environment(e))) ||
            'GlassDesertEnvironment';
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
