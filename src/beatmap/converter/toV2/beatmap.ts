import { getLogger } from '../../../logger.ts';
import type { Easings } from '../../../types/easings.ts';
import type { FloatPointDefinition } from '../../schema/shared/types/custom/heck.ts';
import type { ICustomEventAssignFogTrack } from '../../schema/v2/types/custom/customEvent.ts';
import type { IChromaMaterial } from '../../schema/v2/types/custom/chroma.ts';
import type { ICustomDataNote } from '../../schema/v2/types/custom/note.ts';
import type { ICustomDataObstacle } from '../../schema/v2/types/custom/obstacle.ts';
import type { ICustomDataDifficulty } from '../../schema/wrapper/types/custom/difficulty.ts';
import type { IWrapBeatmap } from '../../schema/wrapper/types/beatmap.ts';
import { hasNoodleExtensionsNoteV2 } from '../../helpers/modded/has.ts';
import { NoteDirectionAngle } from '../../misc/remaps.ts';
import type { NoteDirection } from '../../schema/shared/types/constants.ts';
import { vectorMul } from '../../../utils/math/vector.ts';
import eventToV2 from '../customData/_eventToV2.ts';
import objectToV2 from '../customData/_objectToV2.ts';
import { convertDifficultyCustomData, renameCustomDataKey } from '../customData/_helpers.ts';
import {
   checkAnimateTrackExpansion,
   resolveFogTrack,
   trackAnimationToV2,
} from '../customData/_trackAnimation.ts';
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
 *
 * @throws {RangeError} If an AnimateTrack repeat is not a nonnegative integer, the expanded
 * events exceed the array length limit, or the final beat is nonfinite.
 * @throws {Error} If both custom event lists contain entries, a track transform or environment
 * entry cannot be converted, or fog does not target a single global track.
 * @throws {Error} If legacy rotation events coexist with nonzero object lanes or objects at the
 * same beat require different rotations modulo 360°.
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
         checkAnimateTrackExpansion(data.difficulty.customData);
         fromV3(data);
         data.version = 2;
         break;
      case 4: {
         const { fakeBombNotes, fakeColorNotes, fakeObstacles } = data.difficulty.customData;
         const applyRotation = prepareV4Rotation(data, {
            bombNotes: fakeBombNotes?.map((obj) => obj.b ?? 0),
            colorNotes: fakeColorNotes?.map((obj) => obj.b ?? 0),
            obstacles: fakeObstacles?.map((obj) => obj.b ?? 0),
         });
         checkAnimateTrackExpansion(data.difficulty.customData);
         fromV3(data);
         data.version = 2;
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

/**
 * @throws {Error} If both custom event lists contain entries, a track transform or environment
 * entry cannot be converted, or fog does not target a single global track.
 */
function fromV3<T extends IWrapBeatmap>(bm: T) {
   convertDifficultyCustomData(bm.difficulty.customData, convertCustomData);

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
}

// Keep accepting bare scalars. Heck reads point arrays or named definitions.
function fogPoints(
   value: number | string | FloatPointDefinition | undefined,
): string | FloatPointDefinition | undefined {
   return typeof value === 'number' ? [value] : value;
}

/**
 * @throws {Error} If a track transform or environment entry cannot be converted or fog does not
 * target a single global track.
 */
function convertCustomData(cd: ICustomDataDifficulty) {
   const logger = getLogger();
   const pointDefinitions = cd.pointDefinitions ?? {};

   for (const k in cd) {
      if (k === 'customEvents') {
         cd._customEvents = [];
         let assignment: ICustomEventAssignFogTrack | undefined;
         for (const ce of cd.customEvents!) {
            if (ce.t === 'AnimateTrack') {
               for (let i = 0, repeat = ce.d.repeat ?? 0; i <= repeat; i++) {
                  cd._customEvents.push({
                     _time: ce.b + (ce.d.duration ?? 0) * i,
                     _type: 'AnimateTrack',
                     _data: trackAnimationToV2(ce.d, pointDefinitions),
                  });
               }
            }
            if (ce.t === 'AssignPathAnimation') {
               cd._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignPathAnimation',
                  _data: trackAnimationToV2(ce.d, pointDefinitions, true),
               });
            }
            if (ce.t === 'AssignTrackParent') {
               cd._customEvents.push({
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
               cd._customEvents.push({
                  _time: ce.b,
                  _type: 'AssignPlayerToTrack',
                  _data: {
                     _track: ce.d.track,
                     _target: ce.d.target,
                  },
               });
            }
            if (ce.t === 'AnimateComponent' && ce.d.BloomFogEnvironment) {
               const fog = ce.d.BloomFogEnvironment;
               const track = resolveFogTrack(ce.d.track, assignment?._data._track);
               // Chroma reads only the track name from AssignFogTrack.
               if (!assignment) {
                  assignment = { _time: ce.b, _type: 'AssignFogTrack', _data: { _track: track } };
                  cd._customEvents.push(assignment);
               } else if (ce.b < assignment._time) {
                  assignment._time = ce.b;
               }
               cd._customEvents.push({
                  _time: ce.b,
                  _type: 'AnimateTrack',
                  _data: {
                     _track: track,
                     _duration: ce.d.duration,
                     _easing: ce.d.easing as Easings | undefined,
                     _attenuation: fogPoints(fog.attenuation),
                     _height: fogPoints(fog.height),
                     _offset: fogPoints(fog.offset),
                     _startY: fogPoints(fog.startY),
                  },
               });
            }
         }
         delete cd.customEvents;
         continue;
      }
      if (k === 'environment') {
         cd._environment = cd.environment!.map((e) => {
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
                  _lightID: e.components?.ILightWithId?.lightID ?? undefined,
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
                  _lightID: e.components?.ILightWithId?.lightID ?? undefined,
               };
            }
            throw new Error('Error converting environment v3 to v2');
         });
         delete cd.environment;
         continue;
      }
      if (k === 'materials') {
         cd._materials = {};
         for (const m in cd.materials) {
            cd._materials[m] = {
               _shader: cd.materials[m].shader,
               _shaderKeywords: cd.materials[m].shaderKeywords,
               _collision: cd.materials[m].collision,
               _track: cd.materials[m].track,
               _color: cd.materials[m].color,
            } as IChromaMaterial;
         }
         delete cd.materials;
         continue;
      }
      if (k === 'pointDefinitions') {
         cd._pointDefinitions = [];
         for (const p in cd.pointDefinitions!) {
            cd._pointDefinitions.push({
               _name: p,
               _points: cd.pointDefinitions[p],
            });
         }
         delete cd.pointDefinitions;
         continue;
      }
      if (k === 'time') {
         cd._time = cd[k];
         delete cd.time;
         continue;
      }
      if (k === 'BPMChanges') {
         cd._BPMChanges = cd[k]?.map((bpmc) => {
            return {
               _time: bpmc.b,
               _BPM: bpmc.m,
               _beatsPerBar: bpmc.p,
               _metronomeOffset: bpmc.o,
            };
         });
         delete cd.BPMChanges;
         continue;
      }
      if (k === 'bookmarks') {
         cd._bookmarks = cd[k]?.map(
            (b) => {
               return { _time: b.b, _name: b.n, _color: b.c };
            },
         );
         delete cd.bookmarks;
         continue;
      }
   }
}
