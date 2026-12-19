import type { ICustomDataDifficulty } from '../../schema/wrapper/types/custom/difficulty.ts';
import { setJsonProperty } from '../../../utils/misc/_jsonProperty.ts';
import { hasOwn } from '../../../utils/misc/_hasOwn.ts';

export function renameKey(obj: Record<string, unknown>, original: string, rename: string) {
   obj[rename] ??= obj[original];
   delete obj[original];
}

export function renameCustomDataKey(
   objects: readonly { customData: Record<string, unknown> }[],
   original: string,
   rename: string,
): void {
   for (let i = 0; i < objects.length; i++) {
      const object = objects[i];
      if (object.customData[original] !== undefined) {
         renameKey(object.customData, original, rename);
      }
   }
}

export function renameKeys(
   obj: object,
   names: Record<string, string>,
): Record<string, unknown> {
   const source = obj as Record<string, unknown>;
   const result: Record<string, unknown> = {};
   for (const original in names) {
      const renamed = names[original];
      result[renamed] = source[renamed] ?? source[original];
   }
   for (const key in source) {
      if (hasOwn(source, key) && !hasOwn(names, key) && !hasOwn(result, key)) {
         result[key] = source[key];
      }
   }
   return result;
}

// Objects and basic events retain unknown and destination keys in input order. Append the
// renamed keys in schema order without copying and deleting every source key.
export function copyRenamedKeys(
   source: Record<string, unknown>,
   names: Record<string, string | null>,
): Record<string, unknown> {
   const result: Record<string, unknown> = {};
   for (const key in source) {
      if (hasOwn(source, key) && !hasOwn(names, key)) setJsonProperty(result, key, source[key]);
   }
   for (const key in names) {
      const target = names[key];
      if (target !== null) result[target] ??= hasOwn(source, key) ? source[key] : undefined;
   }
   return result;
}

export const objectKeys = [
   ['_color', 'color'],
   ['_position', 'coordinates'],
   ['_disableNoteGravity', 'disableNoteGravity'],
   ['_disableNoteLook', 'disableNoteLook'],
   ['_flip', 'flip'],
   ['_localRotation', 'localRotation'],
   ['_noteJumpMovementSpeed', 'noteJumpMovementSpeed'],
   ['_noteJumpStartBeatOffset', 'noteJumpStartBeatOffset'],
   ['_scale', 'size'],
   ['_track', 'track'],
   ['_rotation', 'worldRotation'],
] as const;

export const animationV3Names = {
   _color: 'color',
   _definitePosition: 'definitePosition',
   _dissolve: 'dissolve',
   _dissolveArrow: 'dissolveArrow',
   _interactable: 'interactable',
   _localRotation: 'localRotation',
   _position: 'offsetPosition',
   _rotation: 'offsetWorldRotation',
   _scale: 'scale',
   _time: 'time',
};

export const animationV2Names = {
   color: '_color',
   definitePosition: '_definitePosition',
   dissolve: '_dissolve',
   dissolveArrow: '_dissolveArrow',
   interactable: '_interactable',
   localRotation: '_localRotation',
   offsetPosition: '_position',
   offsetWorldRotation: '_rotation',
   scale: '_scale',
   time: '_time',
};

/** @throws {Error} If both `_customEvents` and `customEvents` contain entries. */
export function checkCustomEventLists(data: ICustomDataDifficulty): void {
   if (data.customEvents?.length && data._customEvents?.length) {
      throw new Error('Resolve both _customEvents and customEvents before converting custom data.');
   }
}

// Transform events and environments before changing objects. The converter only
// replaces top-level entries, so keep both the payloads and the caller's root.
/**
 * @throws {Error} If both custom event lists contain entries or the supplied converter rejects the
 * draft.
 */
export function convertDifficultyCustomData(
   data: ICustomDataDifficulty,
   convert: (draft: ICustomDataDifficulty) => void,
): void {
   checkCustomEventLists(data);
   const draft = { ...data };
   // An empty source list must not replace events already in the target format.
   if (draft.customEvents && draft._customEvents) {
      if (draft.customEvents.length) delete draft._customEvents;
      else if (draft._customEvents.length) delete draft.customEvents;
   }
   convert(draft);
   for (const key of Object.keys(data)) {
      if (!hasOwn(draft, key)) delete data[key];
   }
   for (const key of Object.keys(draft)) {
      if (!hasOwn(data, key) || data[key] !== draft[key]) setJsonProperty(data, key, draft[key]);
   }
}
