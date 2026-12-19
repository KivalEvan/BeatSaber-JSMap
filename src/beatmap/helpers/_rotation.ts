import { assertLegacyRotationOnly } from '../schema/v4/_legacyRotation.ts';
import type {
   IWrapBaseSlider,
   IWrapBeatmap,
   IWrapGridObject,
   IWrapRotationEvent,
} from '../schema/wrapper/types/mod.ts';

type RotationSample = Pick<IWrapGridObject, 'time' | 'laneRotation'>;
type RotationObject = IWrapGridObject | IWrapBaseSlider;
type PendingFakeBeats = Partial<Record<'bombNotes' | 'colorNotes' | 'obstacles', number[]>>;

// Plan against the objects the legacy converter will export before it edits the wrapper.
/**
 * @throws {Error} If legacy rotation events coexist with nonzero object lanes or objects at the
 * same beat require different rotations modulo 360°.
 */
export function prepareV4Rotation(bm: IWrapBeatmap, fakeBeats?: PendingFakeBeats):
   | (() => void)
   | undefined {
   const difficulty = bm.difficulty;
   if (difficulty.rotationEvents.length) {
      assertLegacyRotationOnly(bm);
      return;
   }

   const objects: RotationObject[] = [];
   const samples: RotationSample[] = [];
   const groups:
      readonly (readonly [objects: readonly RotationObject[], pending?: readonly number[]])[] = [
         [difficulty.arcs],
         [difficulty.bombNotes, fakeBeats?.bombNotes],
         [difficulty.chains],
         [difficulty.colorNotes, fakeBeats?.colorNotes],
         [difficulty.obstacles, fakeBeats?.obstacles],
         [bm.lightshow.waypoints],
      ];
   for (const [group, pending] of groups) {
      group.forEach((obj) => {
         objects.push(obj);
         samples.push(obj);
         if ('tailLaneRotation' in obj) {
            samples.push({ time: obj.tailTime, laneRotation: obj.tailLaneRotation });
         }
      });
      pending?.forEach((time) => samples.push({ time, laneRotation: 0 }));
   }
   if (!samples.length) return;
   // Standard maps need neither a sorted timeline nor writes to every lane.
   if (samples.every((sample) => Object.is(sample.laneRotation, 0))) {
      return () => {
         difficulty.rotationEvents = [];
      };
   }
   samples.sort((a, b) => a.time - b.time);

   const events: IWrapRotationEvent[] = [];
   let currentRotation = 0;
   let previousTime: number | undefined;
   for (const { time, laneRotation } of samples) {
      if (time === previousTime) {
         if (currentRotation !== laneRotation && (currentRotation - laneRotation) % 360 !== 0) {
            throw new Error(
               `Cannot convert conflicting rotation constraints at beat ${time}: ` +
                  `lanes ${currentRotation} and ${laneRotation} require different global rotations.`,
            );
         }
         continue;
      }
      const difference = laneRotation - currentRotation;
      if (difference !== 0) {
         events.push({ time, rotation: difference, executionTime: 0, customData: {} });
      }
      currentRotation = laneRotation;
      previousTime = time;
   }

   return () => {
      difficulty.rotationEvents = events;
      for (const obj of objects) {
         obj.laneRotation = 0;
         if ('tailLaneRotation' in obj) obj.tailLaneRotation = 0;
      }
   };
}
