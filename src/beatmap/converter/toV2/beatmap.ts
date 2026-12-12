import { getLogger } from '../../../logger.ts';
import type { IChromaMaterial } from '../../schema/v2/types/custom/chroma.ts';
import type { ICustomDataNote } from '../../schema/v2/types/custom/note.ts';
import type { ICustomDataObstacle } from '../../schema/v2/types/custom/obstacle.ts';
import type { IWrapBeatmap } from '../../schema/wrapper/types/beatmap.ts';
import { hasNoodleExtensionsNoteV2 } from '../../helpers/modded/has.ts';
import { NoteDirectionAngle } from '../../misc/remaps.ts';
import type { NoteDirection } from '../../schema/shared/types/constants.ts';
import { vectorMul } from '../../../utils/math/vector.ts';
import { MAX_ARRAY_LENGTH } from '../../../utils/misc/_arrayLength.ts';
import eventToV2 from '../customData/_eventToV2.ts';
import objectToV2 from '../customData/_objectToV2.ts';
import { renameCustomDataKey } from '../customData/_helpers.ts';
import { trackAnimationToV2 } from '../customData/_trackAnimation.ts';
import { prepareV4Rotation } from '../../helpers/_rotation.ts';

function tag(name: string): string[] {
   return ['convert', 'toV2Beatmap', name];
}

/**
 * Convert to beatmap v2.
 * @example
 * ```ts
 * import { toV2Beatmap, wrapper } from '@kvl/bsmap';
 *
 * const data = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { colorNotes: [{ time: 4, posX: 1, color: 0, direction: 1 }] },
 * });
 * toV2Beatmap(data);
 * console.log(data.difficulty.colorNotes[0].time); // 4
 * ```
 *
 * Serialization to v2 omits data that the format cannot represent.
 * @throws If AnimateTrack repeats cannot be expanded, track transforms cannot be represented
 * safely, or different lanes at the same beat require conflicting rotations.
 */
export function toV2Beatmap<T extends IWrapBeatmap>(
   data: T,
   fromVersion = data.version,
): T {
   const logger = getLogger();

   logger?.tWarn(
      tag('main'),
      'Converting to beatmap v2 may lose certain data!',
   );

   switch (fromVersion) {
      case 1:
      case 2:
         data.version = 2;
         break;
      case 3:
         checkAnimateTrackExpansion(data);
         data.version = 2;
         fromV3(data);
         break;
      case 4: {
         const { fakeBombNotes, fakeColorNotes, fakeObstacles } = data.difficulty.customData;
         const applyRotation = prepareV4Rotation(data, {
            bombNotes: fakeBombNotes?.map((obj) => obj.b ?? 0),
            colorNotes: fakeColorNotes?.map((obj) => obj.b ?? 0),
            obstacles: fakeObstacles?.map((obj) => obj.b ?? 0),
         });
         checkAnimateTrackExpansion(data);
         data.version = 2;
         fromV3(data); // because they're the same anyway
         applyRotation?.();
         break;
      }
      default:
         logger?.tWarn(
            tag('main'),
            'Unknown version: version not supported; misinput? Returning original data.',
         );
   }

   return data;
}

function checkAnimateTrackExpansion(beatmap: IWrapBeatmap): void {
   const events = beatmap.difficulty.customData.customEvents;
   if (!events) return;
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
   }
}

function fromV3<T extends IWrapBeatmap>(bm: T) {
   const logger = getLogger();
   const pointDefinitions = bm.difficulty.customData.pointDefinitions ?? {};

   bm.difficulty.colorNotes.forEach((n) => {
      n.customData = objectToV2(n.customData);
   });
   bm.difficulty.customData.fakeColorNotes?.forEach((n) => {
      const customData: ICustomDataNote = objectToV2(n.customData);
      customData._fake = true;
      bm.difficulty.colorNotes.push({
         time: n.b ?? 0,
         posX: n.x ?? 0,
         posY: n.y ?? 0,
         color: n.c ?? 0,
         direction: n.d ?? 0,
         angleOffset: n.a ?? 0,
         laneRotation: 0,
         customData,
      });
   });
   delete bm.difficulty.customData.fakeColorNotes;
   const colorNotes = bm.difficulty.colorNotes;
   for (let i = 0; i < colorNotes.length; i++) {
      const note = colorNotes[i];
      if (!note.angleOffset) continue;
      const baseAngle = note.direction >= 1000
         ? -(note.direction % 1000)
         : NoteDirectionAngle[note.direction as NoteDirection];
      const angle = ((baseAngle + note.angleOffset) % 360 + 360) % 360;
      // v2 has no vanilla angle offset. Keep Noodle maps in Noodle syntax;
      // otherwise use Mapping Extensions' clockwise angle-from-down encoding.
      if (hasNoodleExtensionsNoteV2(note)) {
         note.customData._cutDirection = angle;
         note.direction = note.direction === 8 ? 8 : 1;
      } else {
         note.direction = (note.direction === 8 ? 2000 : 1000) + ((360 - angle) % 360);
      }
      note.angleOffset = 0;
   }

   bm.difficulty.bombNotes.forEach((b) => {
      b.customData = objectToV2(b.customData);
   });
   bm.difficulty.customData.fakeBombNotes?.forEach((b) => {
      const customData: ICustomDataNote = objectToV2(b.customData);
      customData._fake = true;
      bm.difficulty.bombNotes.push({
         time: b.b ?? 0,
         posX: b.x ?? 0,
         posY: b.y ?? 0,
         color: -1,
         direction: 0,
         laneRotation: 0,
         customData,
      });
   });
   delete bm.difficulty.customData.fakeBombNotes;

   bm.difficulty.obstacles.forEach((o) => {
      o.customData = objectToV2(o.customData);
   });
   bm.difficulty.customData.fakeObstacles?.forEach((o) => {
      const customData: ICustomDataObstacle = objectToV2(o.customData);
      customData._fake = true;
      bm.difficulty.obstacles.push({
         time: o.b ?? 0,
         posX: o.x ?? 0,
         posY: o.y ?? 0,
         duration: o.d ?? 0,
         width: o.w ?? 0,
         height: o.h ?? 0,
         laneRotation: 0,
         customData,
      });
   });
   delete bm.difficulty.customData.fakeObstacles;

   const arcs = bm.difficulty.arcs;
   const waypoints = bm.lightshow.waypoints;
   renameCustomDataKey(arcs, 'worldRotation', '_rotation');
   renameCustomDataKey(waypoints, 'worldRotation', '_rotation');

   bm.lightshow.basicEvents.forEach((e) => {
      e.customData = eventToV2(e.customData);
      if ((e.type === 12 || e.type === 13) && typeof e.customData._speed === 'number') {
         e.customData._preciseSpeed = e.customData._speed;
         delete e.customData._speed;
      }
   });

   for (const k in bm.difficulty.customData) {
      if (k === 'customEvents') {
         bm.difficulty.customData._customEvents = [];
         for (const ce of bm.difficulty.customData.customEvents!) {
            if (ce.t === 'AnimateTrack') {
               for (let i = 0, repeat = ce.d.repeat ?? 0; i <= repeat; i++) {
                  bm.difficulty.customData._customEvents.push({
                     _time: ce.b + (ce.d.duration ?? 0) * i,
                     _type: 'AnimateTrack',
                     _data: trackAnimationToV2(ce.d, pointDefinitions),
                  });
               }
            }
            if (ce.t === 'AssignPathAnimation') {
               bm.difficulty.customData._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignPathAnimation',
                  _data: trackAnimationToV2(ce.d, pointDefinitions, true),
               });
            }
            if (ce.t === 'AssignTrackParent') {
               bm.difficulty.customData._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignTrackParent',
                  _data: {
                     _childrenTracks: ce.d.childrenTracks,
                     _parentTrack: ce.d.parentTrack,
                     _worldPositionStays: ce.d.worldPositionStays,
                  },
               });
            }
            if (ce.t === 'AssignPlayerToTrack') {
               bm.difficulty.customData._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignPlayerToTrack',
                  _data: {
                     _track: ce.d.track,
                     _target: ce.d.target,
                  },
               });
            }
            if (ce.t === 'AnimateComponent' && ce.d.BloomFogEnvironment) {
               bm.difficulty.customData._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignFogTrack',
                  _data: {
                     _track: ce.d.track,
                     _attenuation: typeof ce.d.BloomFogEnvironment.attenuation === 'number'
                        ? ce.d.BloomFogEnvironment.attenuation
                        : 0,
                     _height: typeof ce.d.BloomFogEnvironment.height === 'number'
                        ? ce.d.BloomFogEnvironment.height
                        : 0,
                     _offset: typeof ce.d.BloomFogEnvironment.offset === 'number'
                        ? ce.d.BloomFogEnvironment.offset
                        : 0,
                     _startY: typeof ce.d.BloomFogEnvironment.startY === 'number'
                        ? ce.d.BloomFogEnvironment.startY
                        : 0,
                  },
               });
            }
         }
         delete bm.difficulty.customData.customEvents;
         continue;
      }
      if (k === 'environment') {
         bm.difficulty.customData._environment = bm.difficulty.customData.environment!.map((e) => {
            if (e.id && e.lookupMethod) {
               return {
                  _id: e.id,
                  _lookupMethod: e.lookupMethod,
                  _track: e.track,
                  _duplicate: e.duplicate,
                  _active: e.active,
                  _scale: e.scale,
                  _position: vectorMul(e.position, 1 / 0.6),
                  _rotation: e.rotation,
                  _localPosition: vectorMul(e.localPosition, 1 / 0.6),
                  _localRotation: e.localRotation,
                  _lightID: e.components?.ILightWithId?.lightID,
               };
            }
            if (e.geometry) {
               if (
                  e.components?.ILightWithId?.type ||
                  e.components?.ILightWithId?.lightID
               ) {
                  logger?.tWarn(
                     tag('fromV2'),
                     'v2 geometry cannot be made assignable light to specific type',
                  );
               }
               return {
                  _geometry: e.geometry.type === 'CUSTOM'
                     ? {
                        _type: e.geometry.type,
                        _mesh: {
                           _vertices: e.geometry.mesh.vertices,
                           _uv: e.geometry.mesh.uv,
                           _triangles: e.geometry.mesh.triangles,
                        },
                        _material: typeof e.geometry.material === 'string' ? e.geometry.material : {
                           _shader: e.geometry.material.shader,
                           _shaderKeywords: e.geometry.material
                              .shaderKeywords,
                           _collision: e.geometry.material.collision,
                           _track: e.geometry.material.track,
                           _color: e.geometry.material.color,
                        },
                        _collision: e.geometry.collision,
                     }
                     : {
                        _type: e.geometry.type,
                        _material: typeof e.geometry.material === 'string' ? e.geometry.material : {
                           _shader: e.geometry.material.shader,
                           _shaderKeywords: e.geometry.material
                              .shaderKeywords,
                           _collision: e.geometry.material.collision,
                           _track: e.geometry.material.track,
                           _color: e.geometry.material.color,
                        },
                        _collision: e.geometry.collision,
                     },
                  _track: e.track,
                  _duplicate: e.duplicate,
                  _active: e.active,
                  _scale: e.scale,
                  _position: vectorMul(e.position, 1 / 0.6),
                  _rotation: e.rotation,
                  _localPosition: vectorMul(e.localPosition, 1 / 0.6),
                  _localRotation: e.localRotation,
                  _lightID: e.components?.ILightWithId?.lightID,
               };
            }
            throw new Error('Error converting environment v3 to v2');
         });
         delete bm.difficulty.customData.environment;
         continue;
      }
      if (k === 'materials') {
         bm.difficulty.customData._materials = {};
         for (const m in bm.difficulty.customData.materials) {
            bm.difficulty.customData._materials[m] = {
               _shader: bm.difficulty.customData.materials[m].shader,
               _shaderKeywords: bm.difficulty.customData.materials[m].shaderKeywords,
               _collision: bm.difficulty.customData.materials[m].collision,
               _track: bm.difficulty.customData.materials[m].track,
               _color: bm.difficulty.customData.materials[m].color,
            } as IChromaMaterial;
         }
         delete bm.difficulty.customData.materials;
         continue;
      }
      if (k === 'pointDefinitions') {
         bm.difficulty.customData._pointDefinitions = [];
         for (const p in bm.difficulty.customData.pointDefinitions!) {
            bm.difficulty.customData._pointDefinitions.push({
               _name: p,
               _points: bm.difficulty.customData.pointDefinitions[p],
            });
         }
         delete bm.difficulty.customData.pointDefinitions;
         continue;
      }
      if (k === 'time') {
         bm.difficulty.customData._time = bm.difficulty.customData[k];
         delete bm.difficulty.customData.time;
         continue;
      }
      if (k === 'BPMChanges') {
         bm.difficulty.customData._BPMChanges = bm.difficulty.customData[
            k
         ]?.map((bpmc) => {
            return {
               _time: bpmc.b,
               _BPM: bpmc.m,
               _beatsPerBar: bpmc.p,
               _metronomeOffset: bpmc.o,
            };
         });
         delete bm.difficulty.customData.BPMChanges;
         continue;
      }
      if (k === 'bookmarks') {
         bm.difficulty.customData._bookmarks = bm.difficulty.customData[k]?.map(
            (b) => {
               return { _time: b.b, _name: b.n, _color: b.c };
            },
         );
         delete bm.difficulty.customData.bookmarks;
         continue;
      }
   }
}
