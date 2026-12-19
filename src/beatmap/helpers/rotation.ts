import type {
   IWrapBaseSlider,
   IWrapBeatmap,
   IWrapGridObject,
   IWrapRotationEvent,
} from '../schema/wrapper/types/mod.ts';
import { prepareV4Rotation } from './_rotation.ts';

/** Creates a mapper function that derives lane rotation properties from grid objects based on legacy rotation events. */
export function createRotationLaneLookup<T extends IWrapRotationEvent>(
   rotationEvents: readonly T[],
): (beat: number) => number {
   const events = [...rotationEvents].sort(
      (a, b) => a.time - b.time || a.executionTime - b.executionTime,
   );
   let rotation = 0;
   const rotations = events.map((event) => {
      rotation += event.rotation;
      return Math.round(rotation % 360);
   });
   // Binary search allows serializers to retain their authored object order.
   // The cumulative sum stays unrounded; only the final i32 lane is quantized.
   return (beat: number): number => {
      let low = 0;
      let high = events.length;
      while (low < high) {
         const mid = (low + high) >>> 1;
         const event = events[mid];
         if (event.time < beat || (event.time === beat && event.executionTime === 0)) {
            low = mid + 1;
         } else {
            high = mid;
         }
      }
      return low ? rotations[low - 1] : 0;
   };
}

/** Mutably applies lane rotation properties to object collections based on a mapper function. */
export function assignTimelineRotations<T extends IWrapGridObject | IWrapBaseSlider>(
   objects: readonly T[],
   laneAt: (beat: number) => number,
   skipHoles: boolean,
): void {
   for (let i = 0; i < objects.length; i++) {
      if (skipHoles && !(i in objects)) continue;
      const object = objects[i];
      object.laneRotation = laneAt(object.time);
      if ('tailLaneRotation' in object) {
         // The v3 game loader samples BeatToRotation independently for each endpoint.
         object.tailLaneRotation = laneAt(object.tailTime);
      }
   }
}

/**
 * Backports lane rotation object properties to a global timeline of rotation events.
 *
 * @throws {Error} If legacy rotation events coexist with nonzero object lanes or objects at the
 * same beat require different rotations modulo 360°.
 */
export function convertV4Rotation<T extends IWrapBeatmap>(
   bm: T,
): void {
   prepareV4Rotation(bm)?.();
}
