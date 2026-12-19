import type { ICustomDataNote as IV2CustomDataNote } from '../../beatmap/schema/v2/types/custom/note.ts';
import type { ICustomDataObstacle as IV2CustomDataObstacle } from '../../beatmap/schema/v2/types/custom/obstacle.ts';
import type { ICustomDataNote as IV3CustomDataNote } from '../../beatmap/schema/v3/types/custom/note.ts';
import type { ICustomDataObstacle as IV3CustomDataObstacle } from '../../beatmap/schema/v3/types/custom/obstacle.ts';
import type { ICustomDataSlider } from '../../beatmap/schema/v3/types/custom/slider.ts';
import type { Nullable } from '../../types/utils.ts';
import type { Vector2, Vector3 } from '../../types/vector.ts';
import {
   fixBoolean,
   fixColor,
   fixFloat,
   fixPointDefinition1Base,
   fixPointDefinition3Base,
   fixPointDefinition4Base,
   fixString,
   fixStringAry,
   fixVector2,
   fixVector3,
} from './helpers.ts';

type CoordinateKey = '_position' | 'coordinates' | 'tailCoordinates';

// Imported custom data can use a missing or null axis to inherit a grid position.
function fixNoodleCoordinates(
   data: Partial<Record<CoordinateKey, Nullable<Vector2>>>,
   key: CoordinateKey,
): void {
   const value = data[key];
   if (value == null) return;
   if (!Array.isArray(value)) {
      data[key] = [0, 0];
      return;
   }
   const result: Nullable<Vector2> = [];
   const length = Math.min(value.length, 2);
   for (let i = 0; i < length; i++) {
      const axis = value[i];
      result[i] = axis == null ? axis : fixFloat(axis, 0);
   }
   data[key] = result;
}

// A flat value or modifier has no keyframe time. Its nested arrays are operands.
function needsAnimationRepair(value: unknown): boolean {
   if (!Array.isArray(value)) return value != null;
   return typeof value[0] !== 'string' && !Number.isFinite(value[0]);
}

/**
 * Fix custom data for beatmap object.
 *
 * @throws {TypeError} If a flag cannot be interpreted as a boolean, a jump setting
 * cannot be read as a finite number or an animation field cannot be corrected.
 */
export function fixCustomDataObject(
   cd?:
      & IV2CustomDataNote
      & IV2CustomDataObstacle
      & IV3CustomDataNote
      & IV3CustomDataObstacle
      & ICustomDataSlider,
) {
   if (!cd) {
      return;
   }

   if (cd._color != null) cd._color = fixColor(cd._color, [0, 0, 0, 1]);
   fixNoodleCoordinates(cd, '_position');
   if (cd._disableNoteGravity != null) {
      cd._disableNoteGravity = fixBoolean(cd._disableNoteGravity, false);
   }
   if (cd._disableNoteLook != null) {
      cd._disableNoteLook = fixBoolean(cd._disableNoteLook, false);
   }
   if (cd._flip != null) cd._flip = fixVector2(cd._flip, [0, 0]);
   if (cd._localRotation != null) {
      cd._localRotation = fixVector3(cd._localRotation, [0, 0, 0]);
   }
   if (cd._noteJumpMovementSpeed != null) {
      cd._noteJumpMovementSpeed = fixFloat(cd._noteJumpMovementSpeed, 10);
   }
   if (cd._noteJumpStartBeatOffset != null) {
      cd._noteJumpStartBeatOffset = fixFloat(cd._noteJumpStartBeatOffset, 0);
   }
   if (cd._disableSpawnEffect != null) {
      cd._disableSpawnEffect = fixBoolean(cd._disableSpawnEffect, false);
   }
   if (cd._scale != null) cd._scale = fixVector3(cd._scale, [1, 1, 1]);
   if (cd._track != null) {
      cd._track = Array.isArray(cd._track)
         ? fixStringAry(cd._track, 'unknownTrack')
         : fixString(cd._track, 'unknownTrack');
   }
   if (cd._interactable != null) {
      cd._interactable = fixBoolean(cd._interactable, false);
   }
   if (cd._fake != null) cd._fake = fixBoolean(cd._fake, false);
   if (cd._rotation != null) {
      cd._rotation = Array.isArray(cd._rotation)
         ? fixVector3(cd._rotation, [0, 0, 0])
         : fixFloat(cd._rotation, 0);
   }
   if (cd._animation != null) {
      if (needsAnimationRepair(cd._animation._color)) {
         cd._animation._color = Array.isArray(cd._animation._color)
            ? fixPointDefinition4Base(cd._animation._color, [0, 0, 0, 1])
            : fixString(cd._animation._color, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._definitePosition)) {
         cd._animation._definitePosition = Array.isArray(cd._animation._definitePosition)
            ? fixPointDefinition3Base(cd._animation._definitePosition, [0, 0, 0])
            : fixString(cd._animation._definitePosition, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._dissolve)) {
         cd._animation._dissolve = Array.isArray(cd._animation._dissolve)
            ? fixPointDefinition1Base(cd._animation._dissolve, 0)
            : fixString(cd._animation._dissolve, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._dissolveArrow)) {
         cd._animation._dissolveArrow = Array.isArray(cd._animation._dissolveArrow)
            ? fixPointDefinition1Base(cd._animation._dissolveArrow, 0)
            : fixString(cd._animation._dissolveArrow, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._interactable)) {
         cd._animation._interactable = Array.isArray(cd._animation._interactable)
            ? fixPointDefinition1Base(cd._animation._interactable, 0)
            : fixString(cd._animation._interactable, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._localRotation)) {
         cd._animation._localRotation = Array.isArray(cd._animation._localRotation)
            ? fixPointDefinition3Base(cd._animation._localRotation, [0, 0, 0])
            : fixString(cd._animation._localRotation, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._position)) {
         cd._animation._position = Array.isArray(cd._animation._position)
            ? fixPointDefinition3Base(cd._animation._position, [0, 0, 0])
            : fixString(cd._animation._position, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._rotation)) {
         cd._animation._rotation = Array.isArray(cd._animation._rotation)
            ? fixPointDefinition3Base(cd._animation._rotation, [0, 0, 0])
            : fixString(cd._animation._rotation, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._scale)) {
         cd._animation._scale = Array.isArray(cd._animation._scale)
            ? fixPointDefinition3Base(cd._animation._scale, [0, 0, 0])
            : fixString(cd._animation._scale, 'unknownTrack');
      }
      if (needsAnimationRepair(cd._animation._time)) {
         cd._animation._time = Array.isArray(cd._animation._time)
            ? fixPointDefinition1Base(cd._animation._time, 0)
            : fixString(cd._animation._time, 'unknownTrack');
      }
   }

   if (cd.color != null) cd.color = fixColor(cd.color, [0, 0, 0, 1]);
   fixNoodleCoordinates(cd, 'coordinates');
   fixNoodleCoordinates(cd, 'tailCoordinates');
   if (cd.disableDebris != null) {
      cd.disableDebris = fixBoolean(cd.disableDebris);
   }
   if (cd.disableNoteGravity != null) {
      cd.disableNoteGravity = fixBoolean(cd.disableNoteGravity);
   }
   if (cd.disableNoteLook != null) {
      cd.disableNoteLook = fixBoolean(cd.disableNoteLook);
   }
   if (cd.flip != null) cd.flip = fixVector2(cd.flip, [0, 0]);
   if (cd.localRotation != null) {
      cd.localRotation = fixVector3(cd.localRotation, [0, 0, 0]);
   }
   if (cd.noteJumpMovementSpeed != null) {
      cd.noteJumpMovementSpeed = fixFloat(cd.noteJumpMovementSpeed);
   }
   if (cd.noteJumpStartBeatOffset != null) {
      cd.noteJumpStartBeatOffset = fixFloat(cd.noteJumpStartBeatOffset);
   }
   if (cd.size != null) {
      if (!Array.isArray(cd.size)) cd.size = [null, null, null];
      cd.size.length = 3;
      cd.size = cd.size.map((s) => (typeof s === 'number' ? s : null)) as Vector3;
   }
   if (cd.spawnEffect != null) cd.spawnEffect = fixBoolean(cd.spawnEffect);
   if (cd.track != null) {
      cd.track = Array.isArray(cd.track)
         ? fixStringAry(cd.track, 'unknownTrack')
         : fixString(cd.track, 'unknownTrack');
   }
   if (cd.link != null) {
      cd.link = fixString(cd.link, 'unknownLink');
   }
   if (cd.uninteractable != null) {
      cd.uninteractable = fixBoolean(cd.uninteractable);
   }
   if (cd.worldRotation != null) {
      cd.worldRotation = Array.isArray(cd.worldRotation)
         ? fixVector3(cd.worldRotation, [0, 0, 0])
         : fixFloat(cd.worldRotation, 0);
   }
   if (cd.animation != null) {
      if (needsAnimationRepair(cd.animation.color)) {
         cd.animation.color = Array.isArray(cd.animation.color)
            ? fixPointDefinition4Base(cd.animation.color, [0, 0, 0, 1])
            : fixString(cd.animation.color);
      }
      if (needsAnimationRepair(cd.animation.definitePosition)) {
         cd.animation.definitePosition = Array.isArray(cd.animation.definitePosition)
            ? fixPointDefinition3Base(cd.animation.definitePosition, [0, 0, 0])
            : fixString(cd.animation.definitePosition);
      }
      if (needsAnimationRepair(cd.animation.dissolve)) {
         cd.animation.dissolve = Array.isArray(cd.animation.dissolve)
            ? fixPointDefinition1Base(cd.animation.dissolve, 0)
            : fixString(cd.animation.dissolve);
      }
      if (needsAnimationRepair(cd.animation.dissolveArrow)) {
         cd.animation.dissolveArrow = Array.isArray(cd.animation.dissolveArrow)
            ? fixPointDefinition1Base(cd.animation.dissolveArrow, 0)
            : fixString(cd.animation.dissolveArrow);
      }
      if (needsAnimationRepair(cd.animation.interactable)) {
         cd.animation.interactable = Array.isArray(cd.animation.interactable)
            ? fixPointDefinition1Base(cd.animation.interactable, 1)
            : fixString(cd.animation.interactable);
      }
      if (needsAnimationRepair(cd.animation.localRotation)) {
         cd.animation.localRotation = Array.isArray(cd.animation.localRotation)
            ? fixPointDefinition3Base(cd.animation.localRotation, [0, 0, 0])
            : fixString(cd.animation.localRotation);
      }
      if (needsAnimationRepair(cd.animation.offsetPosition)) {
         cd.animation.offsetPosition = Array.isArray(cd.animation.offsetPosition)
            ? fixPointDefinition3Base(cd.animation.offsetPosition, [0, 0, 0])
            : fixString(cd.animation.offsetPosition);
      }
      if (needsAnimationRepair(cd.animation.offsetWorldRotation)) {
         cd.animation.offsetWorldRotation = Array.isArray(cd.animation.offsetWorldRotation)
            ? fixPointDefinition3Base(cd.animation.offsetWorldRotation, [0, 0, 0])
            : fixString(cd.animation.offsetWorldRotation);
      }
      if (needsAnimationRepair(cd.animation.scale)) {
         cd.animation.scale = Array.isArray(cd.animation.scale)
            ? fixPointDefinition3Base(cd.animation.scale, [0, 0, 0])
            : fixString(cd.animation.scale);
      }
      if (needsAnimationRepair(cd.animation.time)) {
         cd.animation.time = Array.isArray(cd.animation.time)
            ? fixPointDefinition1Base(cd.animation.time, 0)
            : fixString(cd.animation.time);
      }
   }
}
