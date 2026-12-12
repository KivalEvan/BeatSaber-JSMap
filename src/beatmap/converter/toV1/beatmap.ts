import { getLogger } from '../../../logger.ts';
import type { IWrapBeatmap } from '../../schema/wrapper/types/beatmap.ts';
import { sortObjectFn } from '../../helpers/sort.ts';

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
      case 4:
         data.version = 1;
         fromV3(data);
         fromV4(data);
         break;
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

function fromV4<T extends IWrapBeatmap>(bm: T) {
   if (bm.difficulty.rotationEvents.length) return;

   const logger = getLogger();
   let impossibleRotationEvt = false;
   const mapTime: Record<number, number> = {};

   const objects = [
      bm.difficulty.arcs,
      bm.difficulty.bombNotes,
      bm.difficulty.chains,
      bm.difficulty.colorNotes,
      bm.difficulty.obstacles,
      bm.lightshow.waypoints,
   ]
      .flat()
      .sort(sortObjectFn);

   for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      if (!(obj.time in mapTime)) {
         mapTime[obj.time] = obj.laneRotation;
      } else if (mapTime[obj.time] !== obj.laneRotation) {
         impossibleRotationEvt = true;
         break;
      }
   }

   if (impossibleRotationEvt) {
      logger?.warn(tag('fromV4'), 'Impossible rotation event cannot be represented in v1!');
   } else {
      bm.difficulty.rotationEvents = [];
      let currentRotation = 0;
      // Numeric object keys enumerate integer beats before fractional beats.
      for (let i = 0; i < objects.length; i++) {
         const { time, laneRotation } = objects[i];
         const difference = laneRotation - currentRotation;
         if (difference === 0) continue;
         currentRotation = laneRotation;
         bm.difficulty.rotationEvents.push({
            time,
            rotation: difference,
            executionTime: 0,
            customData: {},
         });
      }
   }
   for (let i = 0; i < objects.length; i++) {
      const obj = objects[i];
      obj.laneRotation = 0;
      if ('tailLaneRotation' in obj) obj.tailLaneRotation = 0;
   }
}
