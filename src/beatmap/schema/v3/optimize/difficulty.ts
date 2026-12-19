import { compactData, sharedData } from '../../../helpers/_compact.ts';
import { round } from '../../../../utils/math/helpers.ts';
import type { IDifficulty } from '../types/difficulty.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import { cleanCustomData, purgeZeros, remapDedupe } from '../../../helpers/optimize.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';
import { referenceRows, resolveIndexed } from '../../shared/_lookup.ts';

/**
 * FX indices may also be used as event types or mod data.
 *
 * @throws {Error} If remapping an FX index list would change a shared payload.
 */
function checkFxPayloads(data: IDifficulty, lists: Set<number[]>, indices: number[]) {
   /** @throws {Error} If a payload contains an FX index list that would change. */
   function check(value: unknown): void {
      if (!value || typeof value !== 'object') return;
      if (Array.isArray(value) && lists.has(value) && value.some((i) => indices[i] !== i)) {
         throw new Error('Conflicting remap of shared FX indices.');
      }
      for (const key in value) check((value as Record<string, unknown>)[key]);
   }

   check(data.basicEventTypesWithKeywords);
   check(data.customData);
   const fx = data._fxEventsCollection;
   for (const rows of [...Object.values(data), fx?._fl, fx?._il]) {
      if (Array.isArray(rows)) {
         for (const row of rows) check(row?.customData);
      }
   }
   for (
      const groups of [
         data.lightColorEventBoxGroups,
         data.lightRotationEventBoxGroups,
         data.lightTranslationEventBoxGroups,
         data.vfxEventBoxGroups,
      ]
   ) {
      for (const group of groups ?? []) {
         for (const box of group.e ?? []) {
            check(box.customData);
            check(box.f?.customData);
            const events = 'e' in box ? box.e : 'l' in box ? box.l : undefined;
            for (const event of events ?? []) {
               if (typeof event === 'object') check(event?.customData);
            }
         }
      }
   }
}

/**
 * @throws {Error} If the float FX table is invalid, an index cannot be resolved, or a
 * remap would change a shared payload.
 * @throws {TypeError} If a non-nullish FX group, box, or index collection is not an array.
 */
function deduplicateFx(data: IDifficulty, shared: WeakSet<object> | null) {
   const floats = data._fxEventsCollection?._fl;
   const tableName = '_fxEventsCollection._fl';
   if (floats !== undefined && !Array.isArray(floats)) {
      resolveIndexed(floats, 0, tableName);
   }
   const [rows, indices] = remapDedupe(floats ?? []);
   // Shared FX lists must be remapped once, after every reference is valid.
   const lists = new Set<number[]>();
   const groups = referenceRows(data.vfxEventBoxGroups, 'vfxEventBoxGroups');
   for (const group of groups) {
      for (const box of referenceRows(group.e, 'vfxEventBoxGroups[].e')) {
         const list = box.l;
         if (list == null || lists.has(list)) continue;
         const source = referenceRows(list, 'vfxEventBoxGroups[].e[].l');
         for (let i = 0; i < source.length; i++) {
            if (i in source) resolveIndexed(floats, source[i], tableName);
         }
         lists.add(list);
      }
   }
   if (floats && rows.length < floats.length && lists.size) {
      // Fast mode already found every shared list. Ordinary serialized FX lists are unique.
      for (const list of lists) {
         if (!shared || shared.has(list)) {
            checkFxPayloads(data, lists, indices);
            break;
         }
      }
      for (const list of lists) {
         for (let i = 0; i < list.length; i++) {
            if (i in list) list[i] = indices[list[i]];
         }
      }
   }
   if (floats) data._fxEventsCollection!._fl = rows;
}

/**
 * Optimize v3 `Difficulty` schema data.
 *
 * @throws {Error} If `options.deduplicate` is enabled and the float FX table is invalid,
 * an FX index cannot be resolved, or remapping would change a shared payload.
 * @throws {TypeError} If `options.deduplicate` is enabled and a non-nullish FX group,
 * box, or index collection is not an array.
 * @throws {Error} If `options.throwNullish` is enabled and custom data cleanup finds
 * an unexpected `null` value, `undefined` array element, or hole in an array.
 */
export function optimizeDifficulty(
   data: IDifficulty,
   options: IOptimizeOptions,
) {
   const compact = options.fastMode ?? true;
   const shared = compact ? sharedData(data) : null;
   if (options.deduplicate) deduplicateFx(data, shared);

   // deno-lint-ignore no-explicit-any
   const d = data as Record<string, any>;
   for (let i1 = 0; i1 < d.bpmEvents!.length; i1++) {
      const o1 = d.bpmEvents[i1];
      cleanCustomData(
         o1.customData!,
         `difficulty.bpmEvents[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.bpmEvents[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.rotationEvents!.length; i1++) {
      const o1 = d.rotationEvents[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.r = round(o1.r, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.rotationEvents[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.rotationEvents[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.colorNotes!.length; i1++) {
      const o1 = d.colorNotes[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.colorNotes[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.colorNotes[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.bombNotes!.length; i1++) {
      const o1 = d.bombNotes[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.bombNotes[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.bombNotes[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.obstacles!.length; i1++) {
      const o1 = d.obstacles[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.d = round(o1.d, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.obstacles[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.obstacles[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.sliders!.length; i1++) {
      const o1 = d.sliders[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.tb = round(o1.tb, options.floatTrim);
         o1.mu = round(o1.mu, options.floatTrim);
         o1.tmu = round(o1.tmu, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.sliders[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.sliders[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.burstSliders!.length; i1++) {
      const o1 = d.burstSliders[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.tb = round(o1.tb, options.floatTrim);
         o1.s = round(o1.s, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.burstSliders[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.burstSliders[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.waypoints!.length; i1++) {
      const o1 = d.waypoints[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.waypoints[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.waypoints[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.basicBeatmapEvents!.length; i1++) {
      const o1 = d.basicBeatmapEvents[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.f = round(o1.f, options.floatTrim);
      }
      // Avoid building a diagnostic path for every vanilla lighting event.
      if (!isEmpty(o1.customData!)) {
         cleanCustomData(
            o1.customData!,
            `difficulty.basicBeatmapEvents[${i1}].customData`,
            options,
         );
      }
      if (compact && !shared!.has(o1)) {
         d.basicBeatmapEvents[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.colorBoostBeatmapEvents!.length; i1++) {
      const o1 = d.colorBoostBeatmapEvents[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.colorBoostBeatmapEvents[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.colorBoostBeatmapEvents[i1] = compactData(o1, options, true);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (!o1.o) delete (o1 as Partial<typeof o1>).o;
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.lightColorEventBoxGroups!.length; i1++) {
      const o1 = d.lightColorEventBoxGroups[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      for (let i2 = 0; i2 < o1.e!.length; i2++) {
         const o2 = o1.e[i2];
         if (options.floatTrim) {
            o2.r = round(o2.r, options.floatTrim);
            o2.w = round(o2.w, options.floatTrim);
            o2.f.l = round(o2.f.l, options.floatTrim);
         }
         for (let i3 = 0; i3 < o2.e!.length; i3++) {
            const o3 = o2.e[i3];
            if (options.floatTrim) {
               o3.b = round(o3.b, options.floatTrim);
               o3.s = round(o3.s, options.floatTrim);
               o3.sb = round(o3.sb, options.floatTrim);
            }
            cleanCustomData(
               o3.customData!,
               `difficulty.lightColorEventBoxGroups[${i1}].e[${i2}].e[${i3}].customData`,
               options,
            );
            if (compact && !shared!.has(o3)) {
               o2.e[i3] = compactData(o3, options);
               continue;
            }
            if (isEmpty(o3.customData!)) {
               delete o3.customData;
            }
            if (options.purgeZeros) purgeZeros(o3);
         }
         cleanCustomData(
            o2.f.customData!,
            `difficulty.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2.f)) {
            o2.f = compactData(o2.f, options);
         } else {
            if (isEmpty(o2.f.customData!)) {
               delete o2.f.customData;
            }
            if (options.purgeZeros) purgeZeros(o2.f);
         }
         cleanCustomData(
            o2.customData!,
            `difficulty.lightColorEventBoxGroups[${i1}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2)) {
            o1.e[i2] = compactData(o2, options);
            continue;
         }
         if (isEmpty(o2.customData!)) {
            delete o2.customData;
         }
         if (options.purgeZeros) purgeZeros(o2);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.lightColorEventBoxGroups[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.lightColorEventBoxGroups[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.lightRotationEventBoxGroups!.length; i1++) {
      const o1 = d.lightRotationEventBoxGroups[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      for (let i2 = 0; i2 < o1.e!.length; i2++) {
         const o2 = o1.e[i2];
         if (options.floatTrim) {
            o2.s = round(o2.s, options.floatTrim);
            o2.w = round(o2.w, options.floatTrim);
            o2.f.l = round(o2.f.l, options.floatTrim);
         }
         for (let i3 = 0; i3 < o2.l!.length; i3++) {
            const o3 = o2.l[i3];
            if (options.floatTrim) {
               o3.b = round(o3.b, options.floatTrim);
               o3.r = round(o3.r, options.floatTrim);
            }
            cleanCustomData(
               o3.customData!,
               `difficulty.lightRotationEventBoxGroups[${i3}].e[${i2}].l[${i3}].customData`,
               options,
            );
            if (compact && !shared!.has(o3)) {
               o2.l[i3] = compactData(o3, options);
               continue;
            }
            if (isEmpty(o3.customData!)) {
               delete o3.customData;
            }
            if (options.purgeZeros) purgeZeros(o3);
         }
         cleanCustomData(
            o2.f.customData!,
            `difficulty.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2.f)) {
            o2.f = compactData(o2.f, options);
         } else {
            if (isEmpty(o2.f.customData!)) {
               delete o2.f.customData;
            }
            if (options.purgeZeros) purgeZeros(o2.f);
         }
         cleanCustomData(
            o2.customData!,
            `difficulty.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2)) {
            o1.e[i2] = compactData(o2, options);
            continue;
         }
         if (isEmpty(o2.customData!)) {
            delete o2.customData;
         }
         if (options.purgeZeros) purgeZeros(o2);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.lightRotationEventBoxGroups[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.lightRotationEventBoxGroups[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < d.lightTranslationEventBoxGroups!.length; i1++) {
      const o1 = d.lightTranslationEventBoxGroups[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      for (let i2 = 0; i2 < o1.e!.length; i2++) {
         const o2 = o1.e[i2];
         if (options.floatTrim) {
            o2.s = round(o2.s, options.floatTrim);
            o2.w = round(o2.w, options.floatTrim);
            o2.f.l = round(o2.f.l, options.floatTrim);
         }
         for (let i3 = 0; i3 < o2.l!.length; i3++) {
            const o3 = o2.l[i3];
            if (options.floatTrim) {
               o3.b = round(o3.b, options.floatTrim);
               o3.t = round(o3.t, options.floatTrim);
            }
            cleanCustomData(
               o3.customData!,
               `difficulty.lightTranslationEventBoxGroups[${i1}].e[${i2}].l[${i3}].customData`,
               options,
            );
            if (compact && !shared!.has(o3)) {
               o2.l[i3] = compactData(o3, options);
               continue;
            }
            if (isEmpty(o3.customData!)) {
               delete o3.customData;
            }
            if (options.purgeZeros) purgeZeros(o3);
         }
         cleanCustomData(
            o2.f.customData!,
            `difficulty.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2.f)) {
            o2.f = compactData(o2.f, options);
         } else {
            if (isEmpty(o2.f.customData!)) {
               delete o2.f.customData;
            }
            if (options.purgeZeros) purgeZeros(o2.f);
         }
         cleanCustomData(
            o2.customData!,
            `difficulty.lightTranslationEventBoxGroups[${i1}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2)) {
            o1.e[i2] = compactData(o2, options);
            continue;
         }
         if (isEmpty(o2.customData!)) {
            delete o2.customData;
         }
         if (options.purgeZeros) purgeZeros(o2);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.lightTranslationEventBoxGroups[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.lightTranslationEventBoxGroups[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < (d.vfxEventBoxGroups?.length ?? 0); i1++) {
      const o1 = d.vfxEventBoxGroups[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      for (let i2 = 0; i2 < (o1.e?.length ?? 0); i2++) {
         const o2 = o1.e[i2];
         if (options.floatTrim) {
            o2.s = round(o2.s, options.floatTrim);
            o2.w = round(o2.w, options.floatTrim);
            o2.f.l = round(o2.f.l, options.floatTrim);
         }
         cleanCustomData(
            o2.f.customData!,
            `difficulty.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2.f)) {
            o2.f = compactData(o2.f, options);
         } else {
            if (isEmpty(o2.f.customData!)) {
               delete o2.f.customData;
            }
            if (options.purgeZeros) purgeZeros(o2.f);
         }
         cleanCustomData(
            o2.customData!,
            `difficulty.vfxEventBoxGroups[${i1}].e[${i2}].customData`,
            options,
         );
         if (compact && !shared!.has(o2)) {
            o1.e[i2] = compactData(o2, options);
            continue;
         }
         if (isEmpty(o2.customData!)) {
            delete o2.customData;
         }
         if (options.purgeZeros) purgeZeros(o2);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty.vfxEventBoxGroups[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d.vfxEventBoxGroups[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < (d._fxEventsCollection?._fl?.length ?? 0); i1++) {
      const o1 = d._fxEventsCollection._fl[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.v = round(o1.v, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty._fxEventsCollection._fl[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d._fxEventsCollection._fl[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (let i1 = 0; i1 < (d._fxEventsCollection?._il?.length ?? 0); i1++) {
      const o1 = d._fxEventsCollection._il[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `difficulty._fxEventsCollection._il[${i1}].customData`,
         options,
      );
      if (compact && !shared!.has(o1)) {
         d._fxEventsCollection._il[i1] = compactData(o1, options);
         continue;
      }
      if (isEmpty(o1.customData!)) {
         delete o1.customData;
      }
      if (options.purgeZeros) purgeZeros(o1);
   }
   for (const o1 of d.basicEventTypesWithKeywords.d) {
      if (options.stringTrim) {
         o1.k = o1.k.trim();
      }
   }
   cleanCustomData(d.customData!, `difficulty.customData`, options, 3);
   if (isEmpty(d.customData!)) {
      delete d.customData;
   }
}
