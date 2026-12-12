import type { Nullable } from '../../../../../types/utils.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';
import type { ICustomDataBase } from '../../../shared/types/custom/customData.ts';
import type {
   FloatPointDefinition,
   Vector3PointDefinition,
} from '../../../shared/types/custom/heck.ts';
import type { PlayerObject } from '../../../shared/types/custom/noodleExtensions.ts';
import type { IHeckBase } from './heck.ts';

/** Noodle Extensions Object interface for Beatmap Object. */
interface INEObject {
   /**
    * Beatwalls grid coordinates. Imported maps may omit an axis or use `null`
    * to fall back to the base grid position.
    *
    * **Type:** `f32` per axis
    */
   _position?: Vector2;
   /**
    * World rotation in degrees, as a Y angle or an XYZ tuple.
    *
    * **Type:** `f32` per component
    */
   _rotation?: number | Vector3;
   /**
    * Local XYZ rotation in degrees.
    *
    * **Type:** `f32` per component
    */
   _localRotation?: Vector3;
   /**
    * Per-object note jump speed.
    *
    * **Type:** `f32`
    */
   _noteJumpMovementSpeed?: number;
   /**
    * Per-object note jump offset in beats.
    *
    * **Type:** `f32`
    */
   _noteJumpStartBeatOffset?: number;
   /** Marks the object as fake in the v2 format. */
   _fake?: boolean;
   /** Controls whether the object can be interacted with. */
   _interactable?: boolean;
}

/**
 * Noodle Extensions Note interface for Beatmap Note.
 */
export interface INENote extends INEObject {
   /**
    * **Type:** `f32`
    */
   _cutDirection?: number;
   _flip?: Vector2;
   _disableNoteGravity?: boolean;
   _disableNoteLook?: boolean;
}

/**
 * Noodle Extensions Obstacle interface for Beatmap Obstacle.
 */
export interface INEObstacle extends INEObject {
   _scale?: Nullable<Vector3>;
}

/**
 * Noodle Extensions Event interface for Beatmap Event.
 */
export interface INEEvent extends ICustomDataBase {
   /**
    * **Type:** `f32`
    */
   _rotation?: number;
}

/** Noodle properties for the v2 `AnimateTrack` event. */
export interface INECustomEventDataAnimateTrack extends Required<IHeckBase> {
   _dissolve?: string | FloatPointDefinition;
   _dissolveArrow?: string | FloatPointDefinition;
   _interactable?: string | FloatPointDefinition;
   _time?: string | FloatPointDefinition;
}

/**
 * AssignPathAnimation interface for Noodle Extensions Custom Event.
 */
export interface INECustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   _dissolve?: string | FloatPointDefinition;
   _dissolveArrow?: string | FloatPointDefinition;
   _interactable?: string | FloatPointDefinition;
   _definitePosition?: string | Vector3PointDefinition;
}

/** Attach child tracks to a parent track. */
export interface INECustomEventDataAssignTrackParent {
   _childrenTracks: string | string[];
   _parentTrack: string;
   _worldPositionStays?: boolean;
}

/**
 * AssignPlayerToTrack interface for Noodle Extensions Custom Event.
 */
export interface INECustomEventDataAssignPlayerToTrack extends Required<IHeckBase> {
   _target?: PlayerObject;
}

/** Per-object v2 path animation. Strings refer to named point definitions. */
export interface INEAnimation {
   _position?: string | Vector3PointDefinition;
   _rotation?: string | Vector3PointDefinition;
   _localRotation?: string | Vector3PointDefinition;
   _scale?: string | Vector3PointDefinition;
   _dissolve?: string | FloatPointDefinition;
   _dissolveArrow?: string | FloatPointDefinition;
   _interactable?: string | FloatPointDefinition;
   _definitePosition?: string | Vector3PointDefinition;
   _time?: string | FloatPointDefinition;
}
