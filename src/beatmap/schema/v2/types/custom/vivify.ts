import type { LooseAutocomplete, Nullable } from '../../../../../types/utils.ts';
import type { AssetBundleTarget } from '../../../shared/types/custom/vivify.ts';

export interface IVivifyCustomDataInfo {
   _assetBundle?: Nullable<
      Record<LooseAutocomplete<AssetBundleTarget>, number>
   >;
   /** **Type:** {@linkcode [schema].AnisotropicFiltering | AnisotropicFiltering} (`i32`) */
   _anisotropicFiltering?: 0 | 1 | 2;
   _antiAliasing?: 0 | 2 | 4 | 8;
   /** **Type:** `i32` */
   _pixelLightCount?: number;
   _realtimeReflectionProbes?: boolean;
   _shadowCascades?: 0 | 2 | 4;
   /** **Type:** `f32` */
   _shadowDistance?: number;
   /** **Type:** {@linkcode [schema].ShadowMaskMode | ShadowMaskMode} (`i32`) */
   _shadowmaskMode?: 0 | 1;
   /** **Type:** `f32` */
   _shadowNearPlaneOffset?: number;
   /** **Type:** {@linkcode [schema].ShadowProjection | ShadowProjection} (`i32`) */
   _shadowProjection?: 0 | 1;
   /** **Type:** {@linkcode [schema].ShadowResolution | ShadowResolution} (`i32`) */
   _shadowResolution?: 0 | 1 | 2 | 3;
   /** **Type:** {@linkcode [schema].Shadows | Shadows} (`i32`) */
   _shadows?: 0 | 1 | 2;
   _softParticles?: boolean;
}
