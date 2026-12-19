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
import type { IHeckBase } from './heck.ts';
import type { LooseAutocomplete } from '../../../../../types/utils.ts';
import type { Vector2, Vector3 } from '../../../../../types/vector.ts';

/** Chroma Material interface for Environment Enhancement. */
export interface IChromaMaterial {
   shader: LooseAutocomplete<ShaderType | EnvironmentMaterial>;
   /** Overrides default shader keywords. */
   shaderKeywords?: LooseAutocomplete<ShaderKeywords>[];
   collision?: boolean;
   track?: string;
   color?: ColorArray;
}

/** Chroma Geometry interface for Environment Enhancement. */
export interface IChromaGeometryBase {
   type: GeometryType;
   /** Inline material or a name from the difficulty's `materials` record. */
   material: IChromaMaterial | string;
   collision?: boolean;
}

/** Chroma Geometry Custom interface for Environment Enhancement. */
export interface IChromaGeometryCustom {
   type: 'CUSTOM';
   mesh: {
      vertices: Vector3[];
      uv?: Vector2[];
      triangles?: number[];
   };
   material: IChromaMaterial | string;
   collision?: boolean;
}

export type IChromaGeometry = IChromaGeometryBase | IChromaGeometryCustom;

export interface IChromaComponentLightWithID {
   /**
    * Assign event type value.
    *
    * **Type:** `i32`
    */
   type?: number;
   /**
    * Request a light ID. A null ID leaves the choice to Chroma.
    *
    * **Type:** `i32`
    */
   lightID?: number | null;
}

export interface IChromaComponentBloomFogEnvironment {
   /** **Type:** `f32` */
   attenuation?: number;
   /** **Type:** `f32` */
   offset?: number;
   /** **Type:** `f32` */
   startY?: number;
   /** **Type:** `f32` */
   height?: number;
}

export interface IChromaComponentTubeBloomPrePassLight {
   /** **Type:** `f32` */
   colorAlphaMultiplier?: number;
   /** **Type:** `f32` */
   bloomFogIntensityMultiplier?: number;
}

/** Chroma Component interface for Environment Enhancement. */
export interface IChromaComponent {
   ILightWithId?: IChromaComponentLightWithID;
   BloomFogEnvironment?: IChromaComponentBloomFogEnvironment;
   TubeBloomPrePassLight?: IChromaComponentTubeBloomPrePassLight;
}

/** Common fields for a v3 Chroma environment enhancement. */
export interface IChromaEnvironmentBase {
   /** Object name or pattern used by `lookupMethod`. */
   id?: unknown;
   /** Match rule for `id`. */
   lookupMethod?: unknown;
   geometry?: unknown;
   /** Assign track to the object for animation use. */
   track?: string;
   /**
    * Number of copies to create.
    *
    * **Type:** `i32`
    */
   duplicate?: number;
   active?: boolean;
   scale?: Vector3;
   position?: Vector3;
   rotation?: Vector3;
   localPosition?: Vector3;
   localRotation?: Vector3;
   /** Assign light ID for duplicated object. */
   components?: IChromaComponent;
}

/**
 * Chroma interface for Environment Enhancement ID.
 */
export interface IChromaEnvironmentID extends IChromaEnvironmentBase {
   id: string;
   lookupMethod: LookupMethod;
   geometry?: never;
}

/**
 * Chroma interface for Environment Enhancement Geometry.
 */
export interface IChromaEnvironmentGeometry extends IChromaEnvironmentBase {
   id?: never;
   lookupMethod?: never;
   geometry: IChromaGeometry;
}

/**
 * Match existing objects by ID or create geometry.
 *
 * @example
 * ```ts
 * const enhancement: IChromaEnvironment = {
 *    id: 'Environment.[0]GlowLine',
 *    lookupMethod: 'Exact',
 *    active: false,
 * };
 * ```
 */
export type IChromaEnvironment = IChromaEnvironmentID | IChromaEnvironmentGeometry;

/** Chroma interface for Beatmap Object Animation Custom Data. */
export interface IChromaAnimation {
   color?: string | ColorArray | Vector4PointDefinition;
}

/** Chroma interface for Beatmap Note Custom Data. */
export interface IChromaNote {
   color?: ColorArray;
   spawnEffect?: boolean;
   disableDebris?: boolean;
}

/** Chroma interface for Beatmap Obstacle Custom Data. */
export interface IChromaObstacle {
   color?: ColorArray;
}

/** Chroma interface for Beatmap Event Light Custom Data. */
export interface IChromaEventLight extends ICustomDataBase {
   color?: ColorArray;
   /**
    * One light ID or a list of light IDs affected by the event.
    *
    * **Type:** `i32`
    */
   lightID?: number | number[];
   lerpType?: 'HSV' | 'RGB';
   easing?: Easings;
}

/** Chroma interface for Beatmap Event Laser Rotation Custom Data. */
export interface IChromaEventLaser extends ICustomDataBase {
   lockRotation?: boolean;
   /** **Type:** `f32` */
   speed?: number;
   /** **Type:** `i32` */
   direction?: number;
}

/** Chroma interface for Beatmap Event Ring Spin Custom Data. */
export interface IChromaEventRing extends ICustomDataBase {
   nameFilter?: string;
   /** **Type:** `f32` */
   rotation?: number;
   /**
    * ChromaGLS also accepts a fractional ring-position scalar in The Second.
    *
    * **Type:** `f32`
    */
   step?: number;
   /** **Type:** `f32` */
   prop?: number;
   /** **Type:** `f32` */
   speed?: number;
   /** **Type:** `i32` */
   direction?: number;
}

/** Chroma interface for Beatmap Event Ring Zoom Custom Data. */
export interface IChromaEventZoom extends ICustomDataBase {
   /**
    * ChromaGLS also accepts a fractional ring-position scalar in The Second.
    *
    * **Type:** `f32`
    */
   step?: number;
   /** **Type:** `f32` */
   speed?: number;
}

/** Chroma color property for `AnimateTrack`. */
export interface IChromaCustomEventDataAnimateTrack extends Required<IHeckBase> {
   color?: string | ColorArray | Vector4PointDefinition;
}

/** Chroma color property for `AssignPathAnimation`. */
export interface IChromaCustomEventDataAssignPathAnimation extends Required<IHeckBase> {
   color?: string | ColorArray | Vector4PointDefinition;
}

/** AnimateComponent interface for Chroma Custom Event. */
export interface IChromaCustomEventDataAnimateComponent extends Required<IHeckBase> {
   /** **Type:** `f32` */
   duration: number;
   easing?: string;
   BloomFogEnvironment?: {
      attenuation?: string | FloatPointDefinition;
      offset?: string | FloatPointDefinition;
      startY?: string | FloatPointDefinition;
      height?: string | FloatPointDefinition;
   };
   TubeBloomPrePassLight?: {
      colorAlphaMultiplier?: string | FloatPointDefinition;
      bloomFogIntensityMultiplier?: string | FloatPointDefinition;
   };
}

/** Chroma Custom Data interface for difficulty custom data. */
export interface IChromaCustomData {
   /** Use pre-1.42.1 ring propagation behavior via BeatToTheFuture. */
   mappedForOldRingPropogationSpeed?: boolean;
   environment?: IChromaEnvironment[];
   materials?: Record<string, IChromaMaterial>;
}
