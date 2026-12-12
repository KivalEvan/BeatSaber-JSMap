//FIXME: i feel like it's better to just check key instead of type of it
import type { IWrapArc } from '../../schema/wrapper/types/arc.ts';
import type { IWrapBasicEvent } from '../../schema/wrapper/types/basicEvent.ts';
import type { IWrapBombNote } from '../../schema/wrapper/types/bombNote.ts';
import type { IWrapChain } from '../../schema/wrapper/types/chain.ts';
import type { IWrapColorNote } from '../../schema/wrapper/types/colorNote.ts';
import type { IWrapObstacle } from '../../schema/wrapper/types/obstacle.ts';
import type { IWrapRotationEvent } from '../../schema/wrapper/types/rotationEvent.ts';
import { RotationValueEventValue } from '../../misc/remaps.ts';
import { isCrouchHeightObstacle, isFullHeightObstacle } from '../core/obstacle.ts';

/**
 * Checks if basic event has Chroma in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasChromaEventV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    lightshow: { basicEvents: [{ customData: { _lightID: 1 } }] },
 * });
 * const object = beatmap.lightshow.basicEvents[0];
 * console.log(hasChromaEventV2(object)); // true
 * ```
 */
export function hasChromaEventV2<
   T extends Pick<IWrapBasicEvent, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData._color) ||
      typeof data.customData._lightID === 'number' ||
      Array.isArray(data.customData._lightID) ||
      typeof data.customData._propID === 'number' ||
      typeof data.customData._lightGradient === 'object' ||
      typeof data.customData._easing === 'string' ||
      typeof data.customData._lerpType === 'string' ||
      typeof data.customData._nameFilter === 'string' ||
      typeof data.customData._reset === 'boolean' ||
      typeof data.customData._rotation === 'number' ||
      typeof data.customData._step === 'number' ||
      typeof data.customData._prop === 'number' ||
      typeof data.customData._speed === 'number' ||
      typeof data.customData._direction === 'number' ||
      typeof data.customData._counterSpin === 'boolean' ||
      typeof data.customData._stepMult === 'number' ||
      typeof data.customData._propMult === 'number' ||
      typeof data.customData._speedMult === 'number' ||
      typeof data.customData._lockPosition === 'boolean' ||
      typeof data.customData._speed === 'number' ||
      typeof data.customData._preciseSpeed === 'number' ||
      typeof data.customData._direction === 'number'
   );
}

/**
 * Checks if note has Chroma in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasChromaNoteV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { colorNotes: [{ customData: { _disableSpawnEffect: true } }] },
 * });
 * const object = beatmap.difficulty.colorNotes[0];
 * console.log(hasChromaNoteV2(object)); // true
 * ```
 */
export function hasChromaNoteV2<
   T extends Pick<IWrapColorNote | IWrapBombNote, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData._color) ||
      typeof data.customData._disableSpawnEffect === 'boolean'
   );
}

/**
 * Checks if note has Noodle Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsNoteV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { colorNotes: [{ customData: { _fake: true } }] },
 * });
 * const object = beatmap.difficulty.colorNotes[0];
 * console.log(hasNoodleExtensionsNoteV2(object)); // true
 * ```
 */
export function hasNoodleExtensionsNoteV2<
   T extends Pick<IWrapColorNote | IWrapBombNote, 'customData'>,
>(data: T): boolean {
   return (
      (data.customData._animation !== null && typeof data.customData._animation === 'object') ||
      typeof data.customData._cutDirection === 'number' ||
      typeof data.customData._disableNoteGravity === 'boolean' ||
      typeof data.customData._disableNoteLook === 'boolean' ||
      typeof data.customData._fake === 'boolean' ||
      Array.isArray(data.customData._flip) ||
      typeof data.customData._interactable === 'boolean' ||
      Array.isArray(data.customData._localRotation) ||
      typeof data.customData._noteJumpMovementSpeed === 'number' ||
      typeof data.customData._noteJumpStartBeatOffset === 'number' ||
      Array.isArray(data.customData._position) ||
      Array.isArray(data.customData._rotation) ||
      typeof data.customData._rotation === 'number'
   );
}

/**
 * Checks if obstacle has Chroma in beatmap v2
 *
 * @example
 * ```ts
 * import { hasChromaObstacleV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { obstacles: [{ customData: { _color: [1, 0, 0] } }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasChromaObstacleV2(object)); // true
 * ```
 */
export function hasChromaObstacleV2<
   T extends Pick<IWrapObstacle, 'customData'>,
>(data: T): boolean {
   return Array.isArray(data.customData._color);
}

/**
 * Checks if obstacle has Noodle Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsObstacleV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { obstacles: [{ customData: { _fake: true } }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasNoodleExtensionsObstacleV2(object)); // true
 * ```
 */
export function hasNoodleExtensionsObstacleV2<
   T extends Pick<IWrapObstacle, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData._animation) ||
      typeof data.customData._fake === 'boolean' ||
      typeof data.customData._interactable === 'boolean' ||
      Array.isArray(data.customData._localRotation) ||
      typeof data.customData._noteJumpMovementSpeed === 'number' ||
      typeof data.customData._noteJumpStartBeatOffset === 'number' ||
      Array.isArray(data.customData._position) ||
      Array.isArray(data.customData._rotation) ||
      Array.isArray(data.customData._scale)
   );
}

/**
 * Checks if obstacle has Mapping Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsObstacleV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { obstacles: [{ posX: 4, posY: 0, width: 1, height: 5 }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasMappingExtensionsObstacleV2(object)); // true
 * ```
 */
export function hasMappingExtensionsObstacleV2<
   T extends Pick<IWrapObstacle, 'posX' | 'posY' | 'width' | 'height'>,
>(data: T): boolean {
   return (
      data.posX < 0 ||
      data.posX > 3 ||
      data.width < 0 ||
      data.width > 4 ||
      !isFullHeightObstacle(data) && !isCrouchHeightObstacle(data)
   );
}

/**
 * Checks if rotation event has Noodle Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsRotationV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { rotationEvents: [{ customData: { _rotation: 20 } }] },
 * });
 * const object = beatmap.difficulty.rotationEvents[0];
 * console.log(hasNoodleExtensionsRotationV2(object)); // true
 * ```
 */
export function hasNoodleExtensionsRotationV2<
   T extends Pick<IWrapRotationEvent, 'customData'>,
>(data: T): boolean {
   return typeof data.customData._rotation === 'number';
}

/**
 * Checks if rotation event has Mapping Extensions in beatmap v2.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsRotationV2, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    difficulty: { rotationEvents: [{ rotation: 20 }] },
 * });
 * const object = beatmap.difficulty.rotationEvents[0];
 * console.log(hasMappingExtensionsRotationV2(object)); // true
 * ```
 */
export function hasMappingExtensionsRotationV2<
   T extends Pick<IWrapRotationEvent, 'rotation'>,
>(data: T): boolean {
   return RotationValueEventValue[data.rotation % 360] === undefined;
}

/**
 * Checks if basic event has Chroma in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasChromaEventV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    lightshow: { basicEvents: [{ customData: { lightID: 1 } }] },
 * });
 * const object = beatmap.lightshow.basicEvents[0];
 * console.log(hasChromaEventV3(object)); // true
 * ```
 */
export function hasChromaEventV3<
   T extends Pick<IWrapBasicEvent, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData.color) ||
      typeof data.customData.lightID === 'number' ||
      Array.isArray(data.customData.lightID) ||
      typeof data.customData.easing === 'string' ||
      typeof data.customData.lerpType === 'string' ||
      typeof data.customData.nameFilter === 'string' ||
      typeof data.customData.rotation === 'number' ||
      typeof data.customData.step === 'number' ||
      typeof data.customData.prop === 'number' ||
      typeof data.customData.speed === 'number' ||
      typeof data.customData.direction === 'number' ||
      typeof data.customData.lockRotation === 'boolean' ||
      typeof data.customData.speed === 'number' ||
      typeof data.customData.direction === 'number'
   );
}

/**
 * Checks if note has Chroma in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasChromaNoteV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { colorNotes: [{ customData: { spawnEffect: false } }] },
 * });
 * const object = beatmap.difficulty.colorNotes[0];
 * console.log(hasChromaNoteV3(object)); // true
 * ```
 */
export function hasChromaNoteV3<
   T extends Pick<IWrapColorNote | IWrapBombNote, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData.color) ||
      typeof data.customData.spawnEffect === 'boolean' ||
      typeof data.customData.disableDebris === 'boolean'
   );
}

/**
 * Checks if note has Noodle Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsNoteV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { colorNotes: [{ customData: { disableNoteGravity: true } }] },
 * });
 * const object = beatmap.difficulty.colorNotes[0];
 * console.log(hasNoodleExtensionsNoteV3(object)); // true
 * ```
 */
export function hasNoodleExtensionsNoteV3<
   T extends Pick<IWrapColorNote | IWrapBombNote, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData.animation) ||
      typeof data.customData.disableNoteGravity === 'boolean' ||
      typeof data.customData.disableNoteLook === 'boolean' ||
      typeof data.customData.disableBadCutDirection === 'boolean' ||
      typeof data.customData.disableBadCutSaberType === 'boolean' ||
      typeof data.customData.disableBadCutSpeed === 'boolean' ||
      Array.isArray(data.customData.flip) ||
      typeof data.customData.uninteractable === 'boolean' ||
      Array.isArray(data.customData.localRotation) ||
      typeof data.customData.noteJumpMovementSpeed === 'number' ||
      typeof data.customData.noteJumpStartBeatOffset === 'number' ||
      Array.isArray(data.customData.coordinates) ||
      Array.isArray(data.customData.worldRotation) ||
      typeof data.customData.worldRotation === 'number' ||
      typeof data.customData.link === 'string'
   );
}

/**
 * Checks if an arc or chain has Noodle Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsSliderV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { chains: [{ customData: { tailCoordinates: [1, 2] } }] },
 * });
 * const object = beatmap.difficulty.chains[0];
 * console.log(hasNoodleExtensionsSliderV3(object)); // true
 * ```
 */
export function hasNoodleExtensionsSliderV3<
   T extends Pick<IWrapArc | IWrapChain, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData.animation) ||
      typeof data.customData.disableNoteGravity === 'boolean' ||
      typeof data.customData.disableNoteLook === 'boolean' ||
      typeof data.customData.disableBadCutDirection === 'boolean' ||
      typeof data.customData.disableBadCutSaberType === 'boolean' ||
      typeof data.customData.disableBadCutSpeed === 'boolean' ||
      Array.isArray(data.customData.flip) ||
      typeof data.customData.uninteractable === 'boolean' ||
      Array.isArray(data.customData.localRotation) ||
      typeof data.customData.noteJumpMovementSpeed === 'number' ||
      typeof data.customData.noteJumpStartBeatOffset === 'number' ||
      Array.isArray(data.customData.coordinates) ||
      Array.isArray(data.customData.tailCoordinates) ||
      Array.isArray(data.customData.worldRotation) ||
      typeof data.customData.worldRotation === 'number' ||
      typeof data.customData.link === 'string'
   );
}

/**
 * Checks if obstacle has Chroma in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasChromaObstacleV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { obstacles: [{ customData: { color: [1, 0, 0] } }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasChromaObstacleV3(object)); // true
 * ```
 */
export function hasChromaObstacleV3<
   T extends Pick<IWrapObstacle, 'customData'>,
>(data: T): boolean {
   return Array.isArray(data.customData.color);
}

/**
 * Checks if obstacle has Noodle Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasNoodleExtensionsObstacleV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { obstacles: [{ customData: { uninteractable: true } }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasNoodleExtensionsObstacleV3(object)); // true
 * ```
 */
export function hasNoodleExtensionsObstacleV3<
   T extends Pick<IWrapObstacle, 'customData'>,
>(data: T): boolean {
   return (
      Array.isArray(data.customData.animation) ||
      typeof data.customData.uninteractable === 'boolean' ||
      Array.isArray(data.customData.localRotation) ||
      typeof data.customData.noteJumpMovementSpeed === 'number' ||
      typeof data.customData.noteJumpStartBeatOffset === 'number' ||
      Array.isArray(data.customData.coordinates) ||
      Array.isArray(data.customData.worldRotation) ||
      Array.isArray(data.customData.size)
   );
}

/**
 * Checks if obstacle has Mapping Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsObstacleV3, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { obstacles: [{ posX: 0, posY: 3, width: 1, height: 1 }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasMappingExtensionsObstacleV3(object)); // true
 * ```
 */
export function hasMappingExtensionsObstacleV3<
   T extends Pick<IWrapObstacle, 'posX' | 'posY' | 'width' | 'height'>,
>(data: T): boolean {
   return (
      data.posY < 0 ||
      data.posY > 2 ||
      data.posX <= -1000 ||
      data.posX >= 1000 ||
      data.width <= -1000 ||
      data.width >= 1000 ||
      data.height <= -1000 ||
      data.height >= 1000
   );
}

/**
 * Checks if obstacle has Mapping Extensions in beatmap v4.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsObstacleV4, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 4,
 *    difficulty: { obstacles: [{ posX: 0, posY: 5, width: 1, height: 1 }] },
 * });
 * const object = beatmap.difficulty.obstacles[0];
 * console.log(hasMappingExtensionsObstacleV4(object)); // true
 * ```
 */
export function hasMappingExtensionsObstacleV4<
   T extends Pick<IWrapObstacle, 'posX' | 'posY' | 'width' | 'height'>,
>(data: T): boolean {
   return (
      data.posY < 0 ||
      data.posY > 4 ||
      data.posX <= -1000 ||
      data.posX >= 1000 ||
      data.width <= -1000 ||
      data.width >= 1000 ||
      data.height <= -1000 ||
      data.height >= 1000
   );
}

/**
 * Checks if arc has Mapping Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsArc, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { arcs: [{ posX: 0, posY: 0, direction: 1000, tailDirection: 0 }] },
 * });
 * const object = beatmap.difficulty.arcs[0];
 * console.log(hasMappingExtensionsArc(object)); // true
 * ```
 */
export function hasMappingExtensionsArc<
   T extends Pick<IWrapArc, 'posX' | 'posY' | 'direction' | 'tailDirection'>,
>(data: T): boolean {
   return (
      data.posY > 2 ||
      data.posY < 0 ||
      data.posX <= -1000 ||
      data.posX >= 1000 ||
      (data.direction >= 1000 && data.direction <= 1360) ||
      (data.tailDirection >= 1000 && data.tailDirection <= 1360)
   );
}

/**
 * Checks if bomb note has Mapping Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsBombNote, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { bombNotes: [{ posX: 4, posY: 0 }] },
 * });
 * const object = beatmap.difficulty.bombNotes[0];
 * console.log(hasMappingExtensionsBombNote(object)); // true
 * ```
 */
export function hasMappingExtensionsBombNote<
   T extends Pick<IWrapBombNote, 'posX' | 'posY'>,
>(data: T): boolean {
   return data.posX > 3 || data.posX < 0 || data.posY > 2 || data.posY < 0;
}

/**
 * Checks if chain has Mapping Extensions in beatmap v3.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsChain, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { chains: [{ posX: 0, posY: 0, direction: 1000 }] },
 * });
 * const object = beatmap.difficulty.chains[0];
 * console.log(hasMappingExtensionsChain(object)); // true
 * ```
 */
export function hasMappingExtensionsChain<
   T extends Pick<IWrapChain, 'posX' | 'posY' | 'direction'>,
>(data: T): boolean {
   return (
      data.posY > 2 ||
      data.posY < 0 ||
      data.posX <= -1000 ||
      data.posX >= 1000 ||
      (data.direction >= 1000 && data.direction <= 1360)
   );
}

/**
 * Checks if note has Mapping Extensions.
 *
 * @example
 * ```ts
 * import { hasMappingExtensionsNote, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 3,
 *    difficulty: { colorNotes: [{ posX: 4, posY: 0, direction: 0 }] },
 * });
 * const object = beatmap.difficulty.colorNotes[0];
 * console.log(hasMappingExtensionsNote(object)); // true
 * ```
 */
export function hasMappingExtensionsNote<
   T extends Pick<IWrapColorNote, 'posX' | 'posY' | 'direction'>,
>(data: T): boolean {
   return (
      data.posX > 3 ||
      data.posX < 0 ||
      data.posY > 2 ||
      data.posY < 0 ||
      (data.direction >= 1000 && data.direction <= 1360) ||
      (data.direction >= 2000 && data.direction <= 2360)
   );
}
