import { getLogger } from '../../../logger.ts';
import type { IWrapBeatmap } from '../../schema/wrapper/types/beatmap.ts';
import { toV3Beatmap } from '../toV3/beatmap.ts';
import { legacyRotationLaneAt } from '../../schema/v4/_legacyRotation.ts';
import { assignTimelineRotations, createRotationLaneLookup } from '../../helpers/rotation.ts';

function tag(name: string): string[] {
   return ['convert', 'toV4Beatmap', name];
}

/**
 * Convert to beatmap v4.
 * @example
 * ```ts
 * import { toV4Beatmap, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { colorNotes: [{ time: 4, posX: 1, color: 0, direction: 1 }] },
 * });
 * toV4Beatmap(data);
 * console.log(data.difficulty.colorNotes[0].time); // 4
 * ```
 *
 * **WARNING:** Custom data may be lost on conversion, as well as other incompatible attributes.
 *
 * Current v4 data is left intact. Legacy event-only v4 rotations are replaced
 * with native object lanes in place.
 *
 * @throws {Error} If legacy v4 rotation events coexist with nonzero native lanes, or v2 custom
 * events, track transforms or environment entries cannot be converted to v3.
 */
export function toV4Beatmap<T extends IWrapBeatmap>(
   data: T,
   fromVersion = data.version,
): T {
   if (fromVersion === 4) {
      if (data.difficulty.rotationEvents.length) {
         const laneAt = legacyRotationLaneAt(data);
         const colorNotes = data.difficulty.colorNotes;
         const bombNotes = data.difficulty.bombNotes;
         const obstacles = data.difficulty.obstacles;
         const arcs = data.difficulty.arcs;
         const chains = data.difficulty.chains;
         const waypoints = data.lightshow.waypoints;
         assignTimelineRotations(colorNotes, laneAt, false);
         assignTimelineRotations(bombNotes, laneAt, false);
         assignTimelineRotations(obstacles, laneAt, false);
         assignTimelineRotations(arcs, laneAt, false);
         assignTimelineRotations(chains, laneAt, false);
         assignTimelineRotations(waypoints, laneAt, false);
         data.difficulty.rotationEvents = [];
      }
      data.version = 4;
      return data;
   }
   const logger = getLogger();

   logger?.tWarn(
      tag('main'),
      'As v4 is similar to v3, the conversion will use v3 convertor alongside.',
   );
   toV3Beatmap(data, fromVersion);
   data.version = 4;

   const arcs = data.difficulty.arcs;
   const bombNotes = data.difficulty.bombNotes;
   const chains = data.difficulty.chains;
   const colorNotes = data.difficulty.colorNotes;
   const obstacles = data.difficulty.obstacles;
   const waypoints = data.lightshow.waypoints;

   if (data.difficulty.rotationEvents.length) {
      const laneAt = createRotationLaneLookup(data.difficulty.rotationEvents);
      assignTimelineRotations(arcs, laneAt, true);
      assignTimelineRotations(bombNotes, laneAt, true);
      assignTimelineRotations(chains, laneAt, true);
      assignTimelineRotations(colorNotes, laneAt, true);
      assignTimelineRotations(obstacles, laneAt, true);
      assignTimelineRotations(waypoints, laneAt, true);

      data.difficulty.rotationEvents = [];
   }

   return data;
}
