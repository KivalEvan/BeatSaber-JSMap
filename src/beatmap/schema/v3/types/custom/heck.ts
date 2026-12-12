import type { Easings } from '../../../../../types/easings.ts';
import type { Vector3PointDefinition } from '../../../shared/types/custom/heck.ts';

/** Heck track names targeted by a v3 custom event. */
export interface IHeckBase {
   track?: string | string[];
}

/** Heck properties for the v3 `AnimateTrack` event. */
export interface IHeckCustomEventDataAnimateTrack extends Required<IHeckBase> {
   /**
    * Animation duration in beats.
    *
    * **Type:** `f32`
    */
   duration?: number;
   /**
    * Number of additional repetitions.
    *
    * **Type:** `i32`
    */
   repeat?: number;
   easing?: Easings;
   position?: string | Vector3PointDefinition;
   rotation?: string | Vector3PointDefinition;
   localRotation?: string | Vector3PointDefinition;
   scale?: string | Vector3PointDefinition;
}

/** Heck properties for the v3 `AssignPathAnimation` event. */
export interface IHeckCustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   /**
    * Transition duration in beats.
    *
    * **Type:** `f32`
    */
   duration?: number;
   easing?: Easings;
   position?: string | Vector3PointDefinition;
   rotation?: string | Vector3PointDefinition;
   localRotation?: string | Vector3PointDefinition;
   scale?: string | Vector3PointDefinition;
}

/** Heck Custom Data interface for difficulty custom data. */
export interface IHeckCustomData {
   eventDefinitions?: unknown[];
}
