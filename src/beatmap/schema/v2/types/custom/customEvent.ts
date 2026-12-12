import type {
   IChromaCustomEventDataAnimateTrack,
   IChromaCustomEventDataAssignFogTrack,
   IChromaCustomEventDataAssignPathAnimation,
} from './chroma.ts';
import type {
   IHeckCustomEventDataAnimateTrack,
   IHeckCustomEventDataAssignPathAnimation,
} from './heck.ts';
import type {
   INECustomEventDataAnimateTrack,
   INECustomEventDataAssignPathAnimation,
   INECustomEventDataAssignPlayerToTrack,
   INECustomEventDataAssignTrackParent,
} from './noodleExtensions.ts';

export type ICustomEventDataAnimateTrack =
   & IHeckCustomEventDataAnimateTrack
   & IChromaCustomEventDataAnimateTrack
   & INECustomEventDataAnimateTrack;

export type ICustomEventDataAssignPathAnimation =
   & IHeckCustomEventDataAssignPathAnimation
   & IChromaCustomEventDataAssignPathAnimation
   & INECustomEventDataAssignPathAnimation;

/**
 * Animate properties of objects on one or more tracks at `_time` in beats.
 *
 * @example
 * ```ts
 * const event: ICustomEventAnimateTrack = {
 *    _time: 8,
 *    _type: 'AnimateTrack',
 *    _data: { _track: 'walls', _duration: 1, _dissolve: [[0, 0], [1, 1]] },
 * };
 * ```
 */
export interface ICustomEventAnimateTrack {
   /**
    * **Type:** `f32`
    */
   _time: number;
   _type: 'AnimateTrack';
   _data: ICustomEventDataAnimateTrack;
}

/** Custom Event interface for AssignPathAnimation. */
export interface ICustomEventAssignPathAnimation {
   /**
    * **Type:** `f32`
    */
   _time: number;
   _type: 'AssignPathAnimation';
   _data: ICustomEventDataAssignPathAnimation;
}

/** Custom Event interface for InvokeEvent. */
// export interface IHeckCustomEventInvokeEvent {
//     _time: number;
//     _type: 'InvokeEvent';
//     _data: IHeckCustomEventDataInvokeEvent;
// }

/** Custom Event interface for AssignFogTrack. */
export interface ICustomEventAssignFogTrack {
   /**
    * **Type:** `f32`
    */
   _time: number;
   _type: 'AssignFogTrack';
   _data: IChromaCustomEventDataAssignFogTrack;
}

/** Custom Event interface for AssignTrackParent. */
export interface ICustomEventAssignTrackParent {
   /**
    * **Type:** `f32`
    */
   _time: number;
   _type: 'AssignTrackParent';
   _data: INECustomEventDataAssignTrackParent;
}

/** Custom Event interface for AssignPlayerToTrack. */
export interface ICustomEventAssignPlayerToTrack {
   /**
    * **Type:** `f32`
    */
   _time: number;
   _type: 'AssignPlayerToTrack';
   _data: INECustomEventDataAssignPlayerToTrack;
}

export type ICustomEvent =
   | ICustomEventAnimateTrack
   | ICustomEventAssignPathAnimation
   | ICustomEventAssignFogTrack
   | ICustomEventAssignTrackParent
   | ICustomEventAssignPlayerToTrack;
