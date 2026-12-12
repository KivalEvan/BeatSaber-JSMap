import type { Nullable } from '../../../../../types/utils.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';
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
   coordinates?: Vector2;
   /**
    * World rotation in degrees, as a Y angle or an XYZ tuple.
    *
    * **Type:** `f32` per component
    */
   worldRotation?: number | Vector3;
   /**
    * Local XYZ rotation in degrees.
    *
    * **Type:** `f32` per component
    */
   localRotation?: Vector3;
   /**
    * Per-object note jump speed.
    *
    * **Type:** `f32`
    */
   noteJumpMovementSpeed?: number;
   /**
    * Per-object note jump offset in beats.
    *
    * **Type:** `f32`
    */
   noteJumpStartBeatOffset?: number;
   /** Prevents interaction when true. */
   uninteractable?: boolean;
}

/**
 * Noodle Extensions Note interface for Beatmap Note.
 */
export interface INENote extends INEObject {
   flip?: Vector2;
   disableNoteGravity?: boolean;
   disableNoteLook?: boolean;
   disableBadCutDirection?: boolean;
   disableBadCutSpeed?: boolean;
   disableBadCutSaberType?: boolean;
   link?: string;
}

/** Noodle Extensions data for arcs and chains. */
export interface INESlider extends INENote {
   /**
    * Tail coordinates. Imported maps may omit an axis or use `null`
    * to fall back to the base tail position.
    *
    * **Type:** `f32` per axis
    */
   tailCoordinates?: Vector2;
}

/**
 * Noodle Extensions Obstacle interface for Beatmap Obstacle.
 */
export interface INEObstacle extends INEObject {
   /** Obstacle width, height, and length. Duration still controls its lifetime. */
   size?: Nullable<Vector3>;
}

/** Noodle properties for the v3 `AnimateTrack` event. */
export interface INECustomEventDataAnimateTrack extends Required<IHeckBase> {
   offsetPosition?: string | Vector3PointDefinition;
   offsetWorldRotation?: string | Vector3PointDefinition;
   dissolve?: string | FloatPointDefinition;
   dissolveArrow?: string | FloatPointDefinition;
   interactable?: string | FloatPointDefinition;
   time?: string | FloatPointDefinition;
}

/**
 * AssignPathAnimation interface for Noodle Extensions Custom Event.
 */
export interface INECustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   offsetPosition?: string | Vector3PointDefinition;
   offsetWorldRotation?: string | Vector3PointDefinition;
   dissolve?: string | FloatPointDefinition;
   dissolveArrow?: string | FloatPointDefinition;
   interactable?: string | FloatPointDefinition;
   definitePosition?: string | Vector3PointDefinition;
}

/** Attach child tracks to a parent track. */
export interface INECustomEventDataAssignTrackParent {
   childrenTracks: string | string[];
   parentTrack: string;
   worldPositionStays?: boolean;
}

/**
 * AssignPlayerToTrack interface for Noodle Extensions Custom Event.
 */
export interface INECustomEventDataAssignPlayerToTrack extends Required<IHeckBase> {
   target?: PlayerObject;
}

/** Per-object v3 path animation. Strings refer to named point definitions. */
export interface INEAnimation {
   offsetPosition?: string | Vector3PointDefinition;
   offsetWorldRotation?: string | Vector3PointDefinition;
   localRotation?: string | Vector3PointDefinition;
   scale?: string | Vector3PointDefinition;
   dissolve?: string | FloatPointDefinition;
   dissolveArrow?: string | FloatPointDefinition;
   interactable?: string | FloatPointDefinition;
   definitePosition?: string | Vector3PointDefinition;
   time?: string | FloatPointDefinition;
}
