import { getLogger } from '../../logger.ts';
import { checkCustomEventLists } from '../converter/customData/_helpers.ts';
import { resolveFogTrack } from '../converter/customData/_trackAnimation.ts';
import type { IWrapBeatmap } from '../schema/wrapper/types/beatmap.ts';
import type { ICompatibilityOptions } from './types/compatibility.ts';
import type { InferBeatmapVersion } from '../schema/shared/types/infer.ts';
import { beatmapConvertMap } from './converter.ts';

type Version = InferBeatmapVersion<'difficulty'>;
const builtInConverters = { ...beatmapConvertMap };
const missingType = '(missing type)';

export function usesBuiltInConverter(target: Version): boolean {
   return beatmapConvertMap[target] === builtInConverters[target];
}

// Check the source before conversion consumes its event array. The four track
// events have counterparts in both formats. Only the fog component maps to v2.
function isTrackEvent(type: string): boolean {
   return type === 'AnimateTrack' || type === 'AssignPathAnimation' ||
      type === 'AssignTrackParent' || type === 'AssignPlayerToTrack';
}

/**
 * @throws {Error} If conversion finds competing event lists or ambiguous v2 fog, or if
 * `throwOn.incompatibleObject` rejects an unsupported event.
 */
export function checkCustomEvents(
   data: IWrapBeatmap,
   target: Version,
   options?: Partial<ICompatibilityOptions>,
): void {
   if (options?.enabled === false || !usesBuiltInConverter(target)) return;
   const { customEvents, _customEvents } = data.difficulty.customData;
   let unsupported: string | undefined;
   if (target === 1 && (customEvents?.length || _customEvents?.length)) {
      unsupported = customEvents?.[0]?.t ?? _customEvents?.[0]?._type ?? missingType;
   } else if (target === 2 && data.version >= 3) {
      checkCustomEventLists(data.difficulty.customData);
      let fogTrack: string | undefined;
      const event = customEvents?.find((event) => {
         if (event.t !== 'AnimateComponent') return !isTrackEvent(event.t);
         if (!event.d.BloomFogEnvironment || event.d.TubeBloomPrePassLight) return true;
         fogTrack = resolveFogTrack(event.d.track, fogTrack);
         return false;
      });
      if (event !== undefined) unsupported = event.t ?? missingType;
   } else if (target >= 3 && data.version === 2) {
      checkCustomEventLists(data.difficulty.customData);
      const event = _customEvents?.find((event) =>
         !isTrackEvent(event._type) && event._type !== 'AssignFogTrack'
      );
      if (event !== undefined) unsupported = event._type ?? missingType;
   }
   if (unsupported === undefined) return;

   const message =
      `Beatmap is not compatible with v${target}: unsupported custom event "${unsupported}"`;
   if (options?.throwOn?.incompatibleObject !== false) throw new Error(message);
   getLogger()?.tWarn(['process', 'compatibilityCheck'], message);
}
