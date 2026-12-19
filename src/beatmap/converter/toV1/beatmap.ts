import { getLogger } from '../../../logger.ts';
import type { IWrapBeatmap } from '../../schema/wrapper/types/beatmap.ts';
import { prepareV4Rotation } from '../../helpers/_rotation.ts';

function tag(name: string): string[] {
   return ['convert', 'toV1Beatmap', name];
}

/**
 * Convert the beatmap wrapper to v1 in place.
 * @example
 * ```ts
 * import { toV1Beatmap, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { colorNotes: [{ time: 4, posX: 1, color: 0, direction: 1 }] },
 * });
 * toV1Beatmap(data);
 * console.log(data.difficulty.colorNotes[0].time); // 4
 * ```
 *
 * Serialization to v1 omits data that the format cannot represent.
 *
 * @throws {Error} If legacy rotation events coexist with nonzero object lanes or objects at the
 * same beat require different rotations modulo 360°.
 */
export function toV1Beatmap<T extends IWrapBeatmap>(
   data: T,
   fromVersion = data.version,
): T {
   const logger = getLogger();

   logger?.tWarn(tag('main'), 'Converting beatmap to v1 may lose certain data!');

   switch (fromVersion) {
      case 1:
      case 2:
         data.version = 1;
         break;
      case 3:
         data.version = 1;
         fromV3(data);
         break;
      case 4: {
         const applyRotation = prepareV4Rotation(data);
         fromV3(data);
         applyRotation?.();
         data.version = 1;
         break;
      }
      default:
         logger?.tWarn(
            tag('main'),
            'Unknown version: version not supported; misinput? Returning original data.',
         );
   }

   return data;
}

function fromV3<T extends IWrapBeatmap>(bm: T) {
   bm.difficulty.customData._time = bm.difficulty.customData.time;
   bm.difficulty.customData._bpmChanges = bm.difficulty.customData.BPMChanges?.map((bpmc) => {
      return {
         _time: bpmc.b,
         _bpm: bpmc.m,
         _beatsPerBar: bpmc.p,
         _metronomeOffset: bpmc.o,
      };
   });
   bm.difficulty.customData._bookmarks = bm.difficulty.customData.bookmarks?.map((b) => {
      return { _time: b.b, _name: b.n };
   });

   delete bm.difficulty.customData.time;
   delete bm.difficulty.customData.BPMChanges;
   delete bm.difficulty.customData.bookmarks;
}
