import type {
   FloatPointDefinition,
   Vector4PointDefinition,
} from '../../../shared/types/custom/heck.ts';
import type { Easings } from '../../../../../types/easings.ts';
import type { ColorArray } from '../../../../../types/colors.ts';
import type { ICustomDataBase } from '../../../shared/types/custom/customData.ts';
import type {
   EnvironmentMaterial,
   GeometryType,
   LookupMethod,
   ShaderKeywords,
   ShaderType,
} from '../../../shared/types/custom/chroma.ts';
import type { IHeckBase, IInfoSettingsCustomData } from './heck.ts';
import type { LooseAutocomplete } from '../../../../../types/utils.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';

/** Chroma Material interface for Environment Enhancement. */
export interface IChromaMaterial {
   _shader: LooseAutocomplete<ShaderType | EnvironmentMaterial>;
   /** Overrides default shader keywords. */
   _shaderKeywords?: LooseAutocomplete<ShaderKeywords>[];
   _collision?: boolean;
   _track?: string;
   _color?: ColorArray;
}

/** Chroma Geometry interface for Environment Enhancement. */
export interface IChromaGeometryBase {
   _type: GeometryType;
   _material: IChromaMaterial | string;
   _collision?: boolean;
}

/** Chroma Geometry Custom interface for Environment Enhancement. */
export interface IChromaGeometryCustom {
   _type: 'CUSTOM';
   _mesh: {
      _vertices: Vector3[];
      _uv?: Vector2[];
      _triangles?: number[];
   };
   _material: IChromaMaterial | string;
   _collision?: boolean;
}

export type IChromaGeometry = IChromaGeometryBase | IChromaGeometryCustom;

/** Common fields for a v2 Chroma environment enhancement. */
export interface IChromaEnvironmentBase {
   /** Object name or pattern used by `_lookupMethod`. */
   _id?: unknown;
   /** Match rule for `_id`. */
   _lookupMethod?: unknown;
   _geometry?: unknown;
   /** Assign track to the object for animation use. */
   _track?: string;
   /**
    * Number of copies to create.
    *
    * **Type:** `i32`
    */
   _duplicate?: number;
   _active?: boolean;
   _scale?: Vector3;
   _position?: Vector3;
   _rotation?: Vector3;
   _localPosition?: Vector3;
   _localRotation?: Vector3;
   /**
    * Assign light ID for duplicated object.
    *
    * **Type:** `i32`
    */
   _lightID?: number;
}

/**
 * Chroma interface for Environment Enhancement ID.
 */
export interface IChromaEnvironmentID extends IChromaEnvironmentBase {
   _id: string;
   _lookupMethod: LookupMethod;
   _geometry?: never;
}

/**
 * Chroma interface for Environment Enhancement Geometry.
 */
export interface IChromaEnvironmentGeometry extends IChromaEnvironmentBase {
   _id?: never;
   _lookupMethod?: never;
   _geometry: IChromaGeometry;
}

/**
 * Match existing objects by ID or create geometry.
 *
 * @example
 * ```ts
 * const enhancement: IChromaEnvironment = {
 *    _id: 'Environment.[0]GlowLine',
 *    _lookupMethod: 'Exact',
 *    _active: false,
 * };
 * ```
 */
export type IChromaEnvironment = IChromaEnvironmentID | IChromaEnvironmentGeometry;

/** Chroma interface for Beatmap Object Animation Custom Data. */
export interface IChromaAnimation {
   _color?: string | ColorArray | Vector4PointDefinition;
}

/** Chroma interface for Beatmap Note Custom Data. */
export interface IChromaNote {
   _color?: ColorArray;
   _disableSpawnEffect?: boolean;
}

/** Chroma interface for Beatmap Obstacle Custom Data. */
export interface IChromaObstacle {
   _color?: ColorArray;
}

export interface IChromaLightGradient {
   /** **Type:** `f32` */
   _duration: number;
   _startColor: ColorArray;
   _endColor: ColorArray;
   _easing?: Easings;
}

/** Chroma interface for Beatmap Event Light Custom Data. */
export interface IChromaEventLight extends ICustomDataBase {
   _color?: ColorArray;
   /**
    * One light ID or a list of light IDs affected by the event.
    *
    * **Type:** `i32`
    */
   _lightID?: number | number[];
   /** **Type:** `i32` */
   _propID?: number;
   _lightGradient?: IChromaLightGradient;
   _lerpType?: 'HSV' | 'RGB';
   _easing?: Easings;
}

/** Chroma interface for Beatmap Event Laser Rotation Custom Data. */
export interface IChromaEventLaser extends ICustomDataBase {
   _lockPosition?: boolean;
   /** **Type:** `f32` */
   _speed?: number;
   /** **Type:** `f32` */
   _preciseSpeed?: number;
   /** **Type:** `i32` */
   _direction?: number;
}

/** Chroma interface for Beatmap Event Ring Spin Custom Data. */
export interface IChromaEventRing extends ICustomDataBase {
   _nameFilter?: string;
   _reset?: boolean;
   /**
    * **Type:** `f32`
    */
   _rotation?: number;
   /**
    * **Type:** `f32`
    */
   _step?: number;
   /**
    * **Type:** `f32`
    */
   _prop?: number;
   /**
    * **Type:** `f32`
    */
   _speed?: number;
   /**
    * **Type:** `i32`
    */
   _direction?: number;
   _counterSpin?: boolean;
   /**
    * **Type:** `f32`
    */
   _stepMult?: number;
   /**
    * **Type:** `f32`
    */
   _propMult?: number;
   /**
    * **Type:** `f32`
    */
   _speedMult?: number;
}

/** Chroma interface for Beatmap Event Ring Zoom Custom Data. */
export interface IChromaEventZoom extends ICustomDataBase {
   /**
    * **Type:** `f32`
    */
   _step?: number;
   /**
    * **Type:** `f32`
    */
   _speed?: number;
}

/** AnimateComponent interface for Chroma Custom Event. */
export interface IChromaCustomEventDataAnimateTrack extends Required<IHeckBase> {
   _color?: string | ColorArray | Vector4PointDefinition;
   _attenuation?: string | FloatPointDefinition;
   _offset?: string | FloatPointDefinition;
   _startY?: string | FloatPointDefinition;
   _height?: string | FloatPointDefinition;
}

/** AnimateComponent interface for Chroma Custom Event. */
export interface IChromaCustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   _color?: string | ColorArray | Vector4PointDefinition;
}

/** AssignFogTrack interface for Chroma Custom Event. */
export interface IChromaCustomEventDataAssignFogTrack extends Required<IHeckBase> {
   /** **Type:** `f32` */
   _attenuation?: number;
   /** **Type:** `f32` */
   _offset?: number;
   /** **Type:** `f32` */
   _startY?: number;
   /** **Type:** `f32` */
   _height?: number;
}

/** Chroma Custom Data interface for difficulty custom data. */
export interface IChromaCustomData {
   /** Use pre-1.42.1 ring propagation behavior via BeatToTheFuture. */
   _mappedForOldRingPropogationSpeed?: boolean;
   _environment?: IChromaEnvironment[];
   _materials?: Record<string, IChromaMaterial>;
}

/** Chroma interface for Difficulty Info Custom Data. */
export interface IChromaInfoCustomData extends IInfoSettingsCustomData {
   /** Use pre-1.42.1 ring propagation behavior via BeatToTheFuture. */
   _mappedForOldRingPropogationSpeed?: boolean;
   _settings?: {
      _chroma?: {
         _disableChromaEvents?: boolean;
         _disableEnvironmentEnhancements?: boolean;
         _disableNoteColoring?: boolean;
         _forceZenModeWalls?: boolean;
      };
   };
   _environmentalRemoval?: string[];
}
