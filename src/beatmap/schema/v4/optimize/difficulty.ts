import { round } from '../../../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import type { IDifficulty } from '../types/difficulty.ts';
import { cleanCustomData, purgeZeros } from '../../../helpers/optimize.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';
import { compactData, sharedData } from '../../../helpers/_compact.ts';
import { referenceRows } from '../../shared/_lookup.ts';
import { RemapPlan } from './_remap.ts';

/**
 * Optimize v4 `Difficulty` schema data.
 *
 * @throws {Error} If `options.deduplicate` is enabled and a deduplicated table is invalid,
 * a checked index cannot be resolved, or a remap conflicts with a shared row.
 * @throws {TypeError} If `options.deduplicate` is enabled and a non-nullish reference
 * collection checked during deduplication is not an array.
 * @throws {Error} If `options.throwNullish` is enabled and custom data cleanup finds
 * an unexpected `null` value, `undefined` array element, or hole in an array.
 */
export function optimizeDifficulty(
   data: IDifficulty,
   options: IOptimizeOptions,
) {
   const compact = options.fastMode ?? true;
   if (options.deduplicate) {
      const plan = new RemapPlan(data);
      const notes = plan.table('colorNotesData');
      const bombs = plan.table('bombNotesData');
      const walls = plan.table('obstaclesData');
      const chains = plan.table('chainsData');
      const arcs = plan.table('arcsData');
      const rotations = plan.table('spawnRotationsData', { omitEmpty: true });

      plan.addRows(data.colorNotes, 'colorNotes', 'i', notes);
      plan.addRows(data.bombNotes, 'bombNotes', 'i', bombs);
      plan.addRows(data.obstacles, 'obstacles', 'i', walls);
      const chainRows = referenceRows(data.chains, 'chains');
      for (let i = 0; i < chainRows.length; i++) {
         const row = chainRows[i];
         plan.add(row, 'ci', chains);
         plan.add(row, 'i', notes);
      }
      const arcRows = referenceRows(data.arcs, 'arcs');
      for (let i = 0; i < arcRows.length; i++) {
         const row = arcRows[i];
         plan.add(row, 'ai', arcs);
         plan.add(row, 'hi', notes);
         plan.add(row, 'ti', notes);
      }
      plan.addRows(data.spawnRotations, 'spawnRotations', 'i', rotations);
      plan.checkUnchanged(data.njsEvents, 'njsEvents', 'i');
      plan.apply();
   }

   const shared = compact ? sharedData(data) : null;

   for (let i = 0; i < (data.arcs?.length ?? 0); i++) {
      const o = data.arcs![i];
      if (options.floatTrim) {
         if (o.hb !== undefined) o.hb = round(o.hb, options.floatTrim);
         if (o.hr !== undefined) o.hr = round(o.hr, options.floatTrim);
         if (o.tb !== undefined) o.tb = round(o.tb, options.floatTrim);
         if (o.tr !== undefined) o.tr = round(o.tr, options.floatTrim);
      }
      cleanCustomData(o.customData!, `difficulty.arcs[${i}].customData`, options);
      if (compact && !shared!.has(o)) {
         data.arcs![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.arcsData?.length ?? 0); i++) {
      const o = data.arcsData![i];
      if (options.floatTrim) {
         if (o.m !== undefined) o.m = round(o.m, options.floatTrim);
         if (o.tm !== undefined) o.tm = round(o.tm, options.floatTrim);
      }
      cleanCustomData(o.customData!, `difficulty.arcsData[${i}].customData`, options);
      if (compact && !shared!.has(o)) {
         data.arcsData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.bombNotes?.length ?? 0); i++) {
      const o = data.bombNotes![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.bombNotes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.bombNotes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.bombNotesData?.length ?? 0); i++) {
      const o = data.bombNotesData![i];
      cleanCustomData(
         o.customData!,
         `difficulty.bombNotesData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.bombNotesData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.chains?.length ?? 0); i++) {
      const o = data.chains![i];
      if (options.floatTrim) {
         if (o.hb !== undefined) o.hb = round(o.hb, options.floatTrim);
         if (o.hr !== undefined) o.hr = round(o.hr, options.floatTrim);
         if (o.tb !== undefined) o.tb = round(o.tb, options.floatTrim);
         if (o.tr !== undefined) o.tr = round(o.tr, options.floatTrim);
      }
      cleanCustomData(o.customData!, `difficulty.chains[${i}].customData`, options);
      if (compact && !shared!.has(o)) {
         data.chains![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.chainsData?.length ?? 0); i++) {
      const o = data.chainsData![i];
      if (options.floatTrim) {
         if (o.s !== undefined) o.s = round(o.s, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.chainsData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.chainsData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.colorNotes?.length ?? 0); i++) {
      const o = data.colorNotes![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
         if (o.r !== undefined) o.r = round(o.r, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.colorNotes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.colorNotes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.colorNotesData?.length ?? 0); i++) {
      const o = data.colorNotesData![i];
      if (options.floatTrim) {
         if (o.a !== undefined) o.a = round(o.a, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.colorNotesData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.colorNotesData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.obstacles?.length ?? 0); i++) {
      const o = data.obstacles![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
         if (o.r !== undefined) o.r = round(o.r, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.obstacles[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.obstacles![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.obstaclesData?.length ?? 0); i++) {
      const o = data.obstaclesData![i];
      if (options.floatTrim) {
         if (o.d !== undefined) o.d = round(o.d, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.obstaclesData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.obstaclesData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   cleanCustomData(data.customData!, `difficulty.customData`, options);
   if (isEmpty(data.customData!)) {
      delete data.customData;
   }
}
