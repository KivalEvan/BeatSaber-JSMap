import type {
   Environment360Name,
   EnvironmentName,
   EnvironmentV2Name,
   EnvironmentV3Name,
   IBasicTrack,
   ITrackDefinitions,
} from '../schema/shared/types/environment.ts';

/**
 * Check if environment is v2 environment.
 *
 * @example
 * ```ts
 * import { isV2Environment } from '@kvl/bsmap';
 *
 * console.log(isV2Environment('DefaultEnvironment')); // true
 * ```
 */
export function isV2Environment(
   environment: EnvironmentName,
): environment is EnvironmentV2Name {
   return (
      environment === 'DefaultEnvironment' ||
      environment === 'OriginsEnvironment' ||
      environment === 'TriangleEnvironment' ||
      environment === 'NiceEnvironment' ||
      environment === 'BigMirrorEnvironment' ||
      environment === 'DragonsEnvironment' ||
      environment === 'KDAEnvironment' ||
      environment === 'MonstercatEnvironment' ||
      environment === 'CrabRaveEnvironment' ||
      environment === 'PanicEnvironment' ||
      environment === 'RocketEnvironment' ||
      environment === 'GreenDayEnvironment' ||
      environment === 'GreenDayGrenadeEnvironment' ||
      environment === 'TimbalandEnvironment' ||
      environment === 'FitBeatEnvironment' ||
      environment === 'LinkinParkEnvironment' ||
      environment === 'BTSEnvironment' ||
      environment === 'KaleidoscopeEnvironment' ||
      environment === 'InterscopeEnvironment' ||
      environment === 'SkrillexEnvironment' ||
      environment === 'BillieEnvironment' ||
      environment === 'HalloweenEnvironment' ||
      environment === 'GagaEnvironment' ||
      environment === 'Halloween2Environment'
   );
}
/**
 * Check if environment is v3 environment.
 *
 * @example
 * ```ts
 * import { isV3Environment } from '@kvl/bsmap';
 *
 * console.log(isV3Environment('WeaveEnvironment')); // true
 * ```
 */
export function isV3Environment(
   environment: EnvironmentName,
): environment is EnvironmentV3Name {
   return (
      environment === 'WeaveEnvironment' ||
      environment === 'PyroEnvironment' ||
      environment === 'EDMEnvironment' ||
      environment === 'TheSecondEnvironment' ||
      environment === 'LizzoEnvironment' ||
      environment === 'TheWeekndEnvironment' ||
      environment === 'RockMixtapeEnvironment' ||
      environment === 'Dragons2Environment' ||
      environment === 'Panic2Environment' ||
      environment === 'QueenEnvironment' ||
      environment === 'LinkinPark2Environment' ||
      environment === 'TheRollingStonesEnvironment' ||
      environment === 'LatticeEnvironment' ||
      environment === 'DaftPunkEnvironment' ||
      environment === 'HipHopEnvironment' ||
      environment === 'ColliderEnvironment' ||
      environment === 'BritneyEnvironment' ||
      environment === 'Monstercat2Environment' ||
      environment === 'MetallicaEnvironment' ||
      environment === 'GridEnvironment' ||
      environment === 'ColdplayEnvironment' ||
      environment === 'ProdigyEnvironment' ||
      environment === 'HipHopMixtape2Environment' ||
      environment === 'Halloween2026Environment' ||
      environment === 'PrismEnvironment' ||
      environment === 'RockMixtape2Environment'
   );
}
/**
 * Check if environment is 360 environment.
 *
 * @example
 * ```ts
 * import { is360Environment } from '@kvl/bsmap';
 *
 * console.log(is360Environment('GlassDesertEnvironment')); // true
 * ```
 */
export function is360Environment(
   environment: EnvironmentName,
): environment is Environment360Name {
   return (
      environment === 'GlassDesertEnvironment' ||
      environment === 'MultiplayerEnvironment'
   );
}

/**
 * Check if event type is a basic event with no special controls.
 *
 * @example
 * ```ts
 * import { isBasicNoneTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 8 }] } });
 * const tracks = getBasicTracksForEnvironment('DefaultEnvironment');
 * console.log(isBasicNoneTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicNoneTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === -1;
}
/**
 * Check if event type is a basic event with "light" controls.
 *
 * @example
 * ```ts
 * import { isBasicLightTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 0 }] } });
 * const tracks = getBasicTracksForEnvironment('DefaultEnvironment');
 * console.log(isBasicLightTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicLightTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 0;
}
/**
 * Check if event type is a basic event with "toggle" controls.
 *
 * @example
 * ```ts
 * import { isBasicToggleTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 8 }] } });
 * const tracks = getBasicTracksForEnvironment('BillieEnvironment');
 * console.log(isBasicToggleTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicToggleTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 1;
}
/**
 * Check if event type is a basic event with "float value" controls.
 *
 * @example
 * ```ts
 * import { isBasicFloatValueTrack, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 40 }] } });
 * const customTracks = { 40: { type: 3 as const } };
 * console.log(isBasicFloatValueTrack(beatmap.lightshow.basicEvents[0].type, customTracks)); // true
 * ```
 */
export function isBasicFloatValueTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 3;
}
/**
 * Check if event type is a basic event with "integer value" controls.
 *
 * @example
 * ```ts
 * import { isBasicIntValueTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 12 }] } });
 * const tracks = getBasicTracksForEnvironment('DefaultEnvironment');
 * console.log(isBasicIntValueTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicIntValueTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 4;
}
/**
 * Check if event type is a basic event with "character selection" controls.
 *
 * @example
 * ```ts
 * import { isBasicBtsTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 40 }] } });
 * const tracks = getBasicTracksForEnvironment('BTSEnvironment');
 * console.log(isBasicBtsTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicBtsTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 5;
}
/**
 * Check if event type is a basic event with "car selection" controls.
 *
 * @example
 * ```ts
 * import { isBasicCarTrack, wrapper } from '@kvl/bsmap';
 * import { getBasicTracksForEnvironment } from '@kvl/bsmap/environment';
 *
 * const beatmap = wrapper.createBeatmap({ lightshow: { basicEvents: [{ type: 8 }] } });
 * const tracks = getBasicTracksForEnvironment('InterscopeEnvironment');
 * console.log(isBasicCarTrack(beatmap.lightshow.basicEvents[0].type, tracks)); // true
 * ```
 */
export function isBasicCarTrack(
   type: number,
   tracks: ITrackDefinitions<IBasicTrack>,
): boolean {
   return tracks[type]?.type === 6;
}
