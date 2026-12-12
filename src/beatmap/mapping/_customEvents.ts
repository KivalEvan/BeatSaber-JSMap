import { getLogger } from '../../logger.ts';
import type { IWrapBeatmap } from '../schema/wrapper/types/beatmap.ts';
import type { ICompatibilityOptions } from './types/compatibility.ts';
import type { InferBeatmapVersion } from '../schema/shared/types/infer.ts';
import { beatmapConvertMap } from './converter.ts';

type Version = InferBeatmapVersion<'difficulty'>;
const builtInConverters = { ...beatmapConvertMap };

export function usesBuiltInConverter(target: Version): boolean {
   return beatmapConvertMap[target] === builtInConverters[target];
}

// Check the source before conversion consumes its event array. The four track
// events have counterparts in both formats. Only the fog component maps to v2.
function isTrackEvent(type: string): boolean {
   return type === 'AnimateTrack' || type === 'AssignPathAnimation' ||
      type === 'AssignTrackParent' || type === 'AssignPlayerToTrack';
}

export function checkCustomEvents(
   data: IWrapBeatmap,
   target: Version,
   options?: Partial<ICompatibilityOptions>,
): void {
   if (options?.enabled === false || !usesBuiltInConverter(target)) return;
   const { customEvents, _customEvents } = data.difficulty.customData;
   let unsupported: string | undefined;
   if (target === 1) {
      unsupported = customEvents?.[0]?.t ?? _customEvents?.[0]?._type;
   } else if (target === 2 && data.version >= 3) {
      unsupported = customEvents?.find((event) =>
         !isTrackEvent(event.t) &&
         !(event.t === 'AnimateComponent' && event.d.BloomFogEnvironment)
      )?.t;
   } else if (target >= 3 && data.version === 2) {
      unsupported = _customEvents?.find((event) =>
         !isTrackEvent(event._type) && event._type !== 'AssignFogTrack'
      )?._type;
   }
   if (unsupported === undefined) return;

   const message =
      `Beatmap is not compatible with v${target}: unsupported custom event "${unsupported}"`;
   if (options?.throwOn?.incompatibleObject !== false) throw new Error(message);
   getLogger()?.tWarn(['process', 'compatibilityCheck'], message);
}
