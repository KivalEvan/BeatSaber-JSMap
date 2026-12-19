import type { ICustomDataDifficulty } from '../../schema/wrapper/types/custom/difficulty.ts';
import { MAX_ARRAY_LENGTH } from '../../../utils/misc/_arrayLength.ts';
import type { ICustomEventDataAnimateTrack as V2TrackData } from '../../schema/v2/types/custom/customEvent.ts';
import type { ICustomEventDataAnimateTrack as V3TrackData } from '../../schema/v3/types/custom/customEvent.ts';
import { animationV2Names, animationV3Names, renameKeys } from './_helpers.ts';

// V2 has one global fog track. Separate component targets cannot be combined.
/**
 * @throws {Error} If the event does not target one nonempty track or changes the global fog track.
 */
export function resolveFogTrack(track: string | string[], previous?: string | string[]): string {
   if (Array.isArray(track) && track.length === 1) track = track[0];
   if (typeof track !== 'string' || !track || (previous !== undefined && previous !== track)) {
      throw new Error('Cannot convert AnimateComponent fog to v2 without a single fog track.');
   }
   return track;
}

// TransformController positions changed from lane units to meters in v3.
// Noodle's offsetPosition did not. Resolve only this property's reference and
// create new points: the definition may also be used by an unscaled property.
/**
 * @throws {Error} If the position refers to a missing definition or contains points that cannot be
 * scaled between lane units and meters.
 */
function scalePosition(
   value: unknown,
   factor: number | null,
   definitions: Record<string, unknown>,
): unknown {
   if (value === undefined || value === null) return value;
   if (typeof value === 'string') {
      if (!(value in definitions)) {
         throw new Error(`Cannot convert position: unknown point definition "${value}"`);
      }
      value = definitions[value];
   }
   if (!Array.isArray(value)) throw new Error('Cannot convert non-array track position');
   /**
    * @throws {Error} If the point lacks three numeric coordinates or contains unsupported
    * modifiers.
    */
   const scalePoint = (point: unknown): unknown[] => {
      if (
         !Array.isArray(point) || point.length < 3 ||
         point.some((n, i) => typeof n !== 'number' && (i < 3 || typeof n !== 'string'))
      ) {
         throw new Error('Cannot convert dynamic track position or point modifiers between units');
      }
      return factor === null ? point : point.map((n, i) => i < 3 ? n * factor : n);
   };
   if (!Array.isArray(value[0])) return scalePoint(value);
   if (factor === null) {
      value.forEach(scalePoint);
      return value;
   }
   return value.map(scalePoint);
}

/** @throws {Error} If a position or rotation targets both Noodle and transform tracks. */
function usesTransformTrack(data: V2TrackData, transformTracks: ReadonlySet<string>): boolean {
   const tracks = Array.isArray(data._track) ? data._track : [data._track];
   const transform = tracks.some((track) => transformTracks.has(track));
   if (
      transform && tracks.some((track) => !transformTracks.has(track)) &&
      (data._position !== undefined || data._rotation !== undefined)
   ) {
      throw new Error('Cannot convert position/rotation on mixed Noodle and transform tracks');
   }
   return transform;
}

/**
 * @throws {Error} If an AnimateTrack transform mixes track types or its position cannot be scaled
 * to meters.
 */
export function trackAnimationToV3(
   data: V2TrackData,
   transformTracks: ReadonlySet<string>,
   definitions: Record<string, unknown>,
   path = false,
): V3TrackData {
   const transform = !path && usesTransformTrack(data, transformTracks);
   const result = renameKeys(data, {
      ...animationV3Names,
      _track: 'track',
      _duration: 'duration',
      _easing: 'easing',
      ...(transform ? { _position: 'position', _rotation: 'rotation' } : {}),
   });
   if (transform) {
      result.position = (data as V2TrackData & { position?: unknown }).position ??
         scalePosition(data._position, 0.6, definitions);
   }
   // Keep the established serialized property order; opaque keys follow it.
   return {
      track: result.track as string | string[],
      duration: result.duration as number | undefined,
      easing: result.easing as V3TrackData['easing'],
      [transform ? 'position' : 'offsetPosition']:
         result[transform ? 'position' : 'offsetPosition'],
      [transform ? 'rotation' : 'offsetWorldRotation']:
         result[transform ? 'rotation' : 'offsetWorldRotation'],
      localRotation: result.localRotation as V3TrackData['localRotation'],
      scale: result.scale as V3TrackData['scale'],
      dissolve: result.dissolve as V3TrackData['dissolve'],
      dissolveArrow: result.dissolveArrow as V3TrackData['dissolveArrow'],
      color: result.color as V3TrackData['color'],
      interactable: result.interactable as V3TrackData['interactable'],
      ...(path
         ? { definitePosition: result.definitePosition }
         : { time: result.time as V3TrackData['time'] }),
      ...result,
   };
}

// Preflight runs the same checks without allocating a converted payload.
/**
 * @throws {Error} If a position or rotation is set together with its offset, or a position
 * cannot be converted to lane units.
 */
function convertTrackTransforms(
   data: V3TrackData & { _position?: unknown },
   definitions: Record<string, unknown>,
   result?: Record<string, unknown>,
): void {
   if (data.position !== undefined) {
      if (data.offsetPosition !== undefined) {
         throw new Error('Cannot represent independent position and offsetPosition in v2');
      }
      const position = data._position ??
         scalePosition(data.position, result ? 1 / 0.6 : null, definitions);
      if (result) {
         result._position = position;
         delete result.position;
      }
   }
   if (data.rotation !== undefined) {
      if (data.offsetWorldRotation !== undefined) {
         throw new Error('Cannot represent independent rotation and offsetWorldRotation in v2');
      }
      if (result) {
         result._rotation ??= data.rotation;
         delete result.rotation;
      }
   }
}

/**
 * @throws {Error} If an AnimateTrack transform conflicts with its offset or its position cannot be
 * scaled to lane units.
 */
export function trackAnimationToV2(
   data: V3TrackData,
   definitions: Record<string, unknown>,
   path = false,
): V2TrackData {
   const result = renameKeys(data, {
      ...animationV2Names,
      track: '_track',
      duration: '_duration',
      easing: '_easing',
   });
   if (!path) {
      delete result.repeat; // AnimateTrack repeats are expanded by the caller.
      convertTrackTransforms(data, definitions, result);
   }
   return {
      _track: result._track as string | string[],
      _duration: result._duration as number | undefined,
      _easing: result._easing as V2TrackData['_easing'],
      _position: result._position as V2TrackData['_position'],
      _rotation: result._rotation as V2TrackData['_rotation'],
      _localRotation: result._localRotation as V2TrackData['_localRotation'],
      _scale: result._scale as V2TrackData['_scale'],
      _dissolve: result._dissolve as V2TrackData['_dissolve'],
      _dissolveArrow: result._dissolveArrow as V2TrackData['_dissolveArrow'],
      _color: result._color as V2TrackData['_color'],
      _interactable: result._interactable as V2TrackData['_interactable'],
      ...(path
         ? { _definitePosition: result._definitePosition }
         : { _time: result._time as V2TrackData['_time'] }),
      ...result,
   };
}

/**
 * @throws {RangeError} If an AnimateTrack repeat is not a nonnegative integer, the expanded
 * events exceed the array length limit, or the final beat is nonfinite.
 * @throws {Error} If a preview encounters a transform that v2 cannot represent.
 */
export function checkAnimateTrackExpansion(cd: ICustomDataDifficulty, preview = false): void {
   const events = cd.customEvents;
   if (!events) return;
   const definitions = cd.pointDefinitions ?? {};
   let remaining = MAX_ARRAY_LENGTH;
   for (let i = 0; i < events.length; i++) {
      const event = events[i];
      if (event.t !== 'AnimateTrack') continue;
      const repeat = event.d.repeat ?? 0;
      if (!Number.isInteger(repeat) || repeat < 0 || repeat >= remaining) {
         throw new RangeError(
            'AnimateTrack repeat must be a nonnegative integer within array limits',
         );
      }
      remaining -= repeat + 1;
      if (!Number.isFinite(event.b + (event.d.duration ?? 0) * repeat)) {
         throw new RangeError('AnimateTrack expansion must produce finite beats');
      }
      if (preview) convertTrackTransforms(event.d, definitions);
   }
}

export function getTrackContext(cd: ICustomDataDifficulty) {
   const transformTracks = new Set<string>();
   const environments = cd._environment ?? [];
   for (let i = 0; i < environments.length; i++) {
      const environment = environments[i];
      if (environment._track) transformTracks.add(environment._track);
   }
   const customEvents = cd._customEvents ?? [];
   for (let i = 0; i < customEvents.length; i++) {
      const event = customEvents[i];
      if (event._type === 'AssignTrackParent') transformTracks.add(event._data._parentTrack);
      if (event._type === 'AssignPlayerToTrack') {
         const tracks = event._data._track;
         const trackList = Array.isArray(tracks) ? tracks : [tracks];
         for (let trackIndex = 0; trackIndex < trackList.length; trackIndex++) {
            const track = trackList[trackIndex];
            transformTracks.add(track);
         }
      }
   }
   const pointDefinitions = Object.fromEntries(
      (cd._pointDefinitions ?? []).map((p) => [p._name, p._points]),
   );
   return { transformTracks, pointDefinitions };
}

/**
 * @throws {Error} If an AnimateTrack transform mixes track types or its position cannot be scaled
 * to meters.
 */
export function checkLegacyTrackTransforms(cd: ICustomDataDifficulty): void {
   if (!cd._customEvents?.length) return;
   const { transformTracks, pointDefinitions } = getTrackContext(cd);
   if (!transformTracks.size) return;
   for (const event of cd._customEvents) {
      if (event._type !== 'AnimateTrack') continue;
      const data = event._data as V2TrackData & { position?: unknown };
      if (usesTransformTrack(data, transformTracks) && data.position == null) {
         scalePosition(data._position, null, pointDefinitions);
      }
   }
}
