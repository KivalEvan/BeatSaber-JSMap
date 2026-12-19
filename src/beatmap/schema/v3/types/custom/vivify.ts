import type { ColorArray } from '../../../../../types/colors.ts';
import type { Easings } from '../../../../../types/easings.ts';
import type { Vector3 } from '../../../../../types/vector.ts';
import type {
   AmbientMode,
   AnisotropicFiltering,
   Bool,
   DefaultReflectionMode,
   FogMode,
   ShadowMaskMode,
   ShadowProjection,
   ShadowResolution,
   Shadows,
} from '../../../shared/types/custom/constants.ts';
import type {
   FloatPointDefinition,
   Vector4PointDefinition,
} from '../../../shared/types/custom/heck.ts';

/** Material or global shader property. The value depends on the property type. */
export interface IVivifyMaterialProperty {
   id: string;
   type: 'Texture' | 'Float' | 'Color' | 'Vector' | 'Keyword';
   value:
      | string
      | number
      | boolean
      | Vector4PointDefinition;
}

/** Animator parameter on an instantiated prefab. */
export interface IVivifyAnimatorProperty {
   id: string;
   type: 'Bool' | 'Float' | 'Integer' | 'Trigger';
   value: number | boolean | FloatPointDefinition;
}

/** Omit a setting to leave it unchanged. Set it to null to reset it. */
export interface IVivifyCameraProperty {
   id?: string;
   properties: {
      depthTextureMode?: string[] | null;
      clearFlags?: 'Skybox' | 'SolidColor' | 'Depth' | 'Nothing' | null;
      backgroundColor?: ColorArray | null;
      culling?: {
         track: string | string[];
         whitelist?: boolean;
      } | null;
      bloomPrePass?: boolean | null;
      mainEffect?: boolean | null;
   };
}

/**
 * Set properties on a material in an asset bundle.
 *
 * @example
 * ```ts
 * const material: IVivifyCustomEventSetMaterialProperty = {
 *    asset: 'assets/materials/screen.mat',
 *    duration: 2,
 *    properties: [{ id: '_Intensity', type: 'Float', value: 0.5 }],
 * };
 * ```
 */
export interface IVivifyCustomEventSetMaterialProperty {
   asset: string;
   /**
    * Animation duration in beats.
    *
    * **Type:** `f32`
    */
   duration?: number;
   easing?: Easings;
   properties: IVivifyMaterialProperty[];
}

/** Set global shader properties over an optional duration in beats. */
export interface IVivifyCustomEventSetGlobalProperty {
   /** **Type:** `f32` */
   duration?: number;
   easing?: Easings;
   properties: IVivifyMaterialProperty[];
}

/** Copy a source texture to one or more destinations, optionally through a material. */
export interface IVivifyCustomEventBlit {
   asset?: string;
   /** **Type:** `i32` */
   priority?: number;
   /** **Type:** `i32` */
   pass?: number;
   order?: 'BeforeMainEffect' | 'AfterMainEffect';
   /** Texture name. `_Main` refers to the camera. */
   source?: string;
   /** Texture names. `_Main` refers to the camera. */
   destination?: string | string[];
   /**
    * Duration in beats. Zero runs the blit for one frame.
    *
    * **Type:** `f32`
    */
   duration?: number;
   easing?: Easings;
   properties?: IVivifyMaterialProperty[];
}

export interface IVivifyCustomEventCreateCamera {
   id: string;
   texture?: string;
   depthTexture?: string;
   properties?: IVivifyCameraProperty['properties'];
}

/** Create a named render texture for use by Vivify events and shaders. */
export interface IVivifyCustomEventCreateScreenTexture {
   id: string;
   /**
    * Divisor for the screen width.
    *
    * **Type:** `f32`
    */
   xRatio?: number;
   /**
    * Divisor for the screen height.
    *
    * **Type:** `f32`
    */
   yRatio?: number;
   /**
    * Texture width in pixels.
    *
    * **Type:** `i32`
    */
   width?: number;
   /**
    * Texture height in pixels.
    *
    * **Type:** `i32`
    */
   height?: number;
   colorFormat?:
      | 'ARGB32'
      | 'Depth'
      | 'ARGBHalf'
      | 'Shadowmap'
      | 'RGB565'
      | 'ARGB4444'
      | 'ARGB1555'
      | 'Default'
      | 'ARGB2101010'
      | 'DefaultHDR'
      | 'ARGB64'
      | 'ARGBFloat'
      | 'RGFloat'
      | 'RGHalf'
      | 'RFloat'
      | 'RHalf'
      | 'R8'
      | 'ARGBInt'
      | 'RGInt'
      | 'RInt'
      | 'BGRA32'
      | 'RGB111110Float'
      | 'RG32'
      | 'RGBAUShort'
      | 'RG16'
      | 'BGRA101010_XR'
      | 'BGR101010_XR'
      | 'R16';
   filterMode?: 'Point' | 'Bilinear' | 'Trilinear';
}

export interface IVivifyCustomEventDeclareRenderTexture {
   id: string;
}

export interface IVivifyCustomEventDestroyTexture {
   id: string;
}

/** Instantiate an asset bundle prefab with an optional ID and track. */
export interface IVivifyCustomEventInstantiatePrefab {
   asset: string;
   id?: string;
   track?: string;
   position?: Vector3;
   localPosition?: Vector3;
   rotation?: Vector3;
   localRotation?: Vector3;
   scale?: Vector3;
}

/** Destroy objects, cameras, or textures by their IDs. */
export interface IVivifyCustomEventDestroyObject {
   id: string | string[];
}

/** Set animator parameters on a prefab identified by `id`. */
export interface IVivifyCustomEventSetAnimatorProperty {
   id: string;
   /** **Type:** `f32` */
   duration?: number;
   easing?: Easings;
   properties: IVivifyAnimatorProperty[];
}

export interface IVivifyCustomEventSetCameraProperty {
   id?: string;
   properties: IVivifyCameraProperty['properties'];
}

/** Assign prefabs to objects on specified tracks or to a saber. */
export interface IVivifyCustomEventAssignObjectPrefab {
   /** `Single` replaces assigned prefabs and `Additive` adds to them. */
   loadMode?: 'Single' | 'Additive';
   colorNotes?: {
      track: string;
      asset?: string;
      anyDirectionAsset?: string;
      debrisAsset?: string;
   };
   /** Prefabs for chain heads. */
   burstSliders?: {
      track: string;
      asset?: string;
      debrisAsset?: string;
   };
   /** Prefabs for chain links. */
   burstSliderElements?: {
      track: string;
      asset?: string;
      debrisAsset?: string;
   };
   /** @deprecated Legacy JSMap spelling. Use `burstSliderElements` for new Vivify events. */
   burstSlidersElement?: IVivifyCustomEventAssignObjectPrefab['burstSliderElements'];
   bombNotes?: {
      track: string;
      asset?: string;
   };
   saber?: {
      type: 'Left' | 'Right' | 'Both';
      asset?: string;
      trailAsset?: string;
      trailTopPos?: Vector3;
      trailBottomPos?: Vector3;
      /** **Type:** `f32` */
      trailDuration?: number;
      /** **Type:** `i32` */
      trailSamplingFrequency?: number;
      /** **Type:** `i32` */
      trailGranularity?: number;
   };
}

export interface IVivifyCustomEventSetRenderingSettings {
   /** **Type:** `f32` */
   duration?: number;
   easing?: Easings;
   renderSettings?: {
      ambientEquatorColor?: Vector4PointDefinition;
      ambientGroundColor?: Vector4PointDefinition;
      /** Direct value type: `f32` */
      ambientIntensity?: number | FloatPointDefinition;
      ambientLight?: Vector4PointDefinition;
      /** Direct value: {@linkcode [schema].AmbientMode | AmbientMode} (`i32`). */
      ambientMode?: AmbientMode | FloatPointDefinition;
      ambientSkyColor?: Vector4PointDefinition;
      /** Direct value: {@linkcode [schema].DefaultReflectionMode | DefaultReflectionMode} (`i32`). */
      defaultReflectionMode?: DefaultReflectionMode | FloatPointDefinition;
      /** Direct value type: `i32` */
      defaultReflectionResolution?: number | FloatPointDefinition;
      /** Direct value type: `f32` */
      flareFadeSpeed?: number | FloatPointDefinition;
      /** Direct value type: `f32` */
      flareStrength?: number | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].Bool | Bool} (`i32`). */
      fog?: Bool | FloatPointDefinition;
      fogColor?: Vector4PointDefinition;
      /** Direct value type: `f32` */
      fogDensity?: number | FloatPointDefinition;
      /** Direct value type: `f32` */
      fogStartDistance?: number | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].FogMode | FogMode} (`i32`). */
      fogMode?: FogMode | FloatPointDefinition;
      /** Direct value type: `f32` */
      fogEndDistance?: number | FloatPointDefinition;
      /** Direct value type: `f32` */
      haloStrength?: number | FloatPointDefinition;
      /** Direct value type: `i32` */
      reflectionBounces?: number | FloatPointDefinition;
      /** Direct value type: `f32` */
      reflectionIntensity?: number | FloatPointDefinition;
      skybox?: string;
      subtractiveShadowColor?: Vector4PointDefinition;
      sun?: string;
   };
   qualitySettings?: {
      /** Direct value: {@linkcode [schema].AnisotropicFiltering | AnisotropicFiltering} (`i32`). */
      anisotropicFiltering?: AnisotropicFiltering | FloatPointDefinition;
      antiAliasing?: 0 | 2 | 4 | 8 | FloatPointDefinition;
      /** Direct value type: `i32` */
      pixelLightCount?: number | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].Bool | Bool} (`i32`). */
      realtimeReflectionProbes?: Bool | FloatPointDefinition;
      shadowCascades?: 0 | 2 | 4 | FloatPointDefinition;
      /** Direct value type: `f32` */
      shadowDistance?: number | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].ShadowMaskMode | ShadowMaskMode} (`i32`). */
      shadowMaskMode?: ShadowMaskMode | FloatPointDefinition;
      /** Direct value type: `f32` */
      shadowNearPlaneOffset?: number | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].ShadowProjection | ShadowProjection} (`i32`). */
      shadowProjection?: ShadowProjection | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].ShadowResolution | ShadowResolution} (`i32`). */
      shadowResolution?: ShadowResolution | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].Shadows | Shadows} (`i32`). */
      shadows?: Shadows | FloatPointDefinition;
      /** Direct value: {@linkcode [schema].Bool | Bool} (`i32`). */
      softParticles?: Bool | FloatPointDefinition;
   };
   xrSettings?: {
      /** Direct value: {@linkcode [schema].Bool | Bool} (`i32`). */
      useOcclusionMesh?: Bool | FloatPointDefinition;
   };
}
