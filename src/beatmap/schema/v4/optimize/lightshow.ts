import { round } from '../../../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import type { ILightshow } from '../types/lightshow.ts';
import { cleanCustomData, purgeZeros } from '../../../helpers/optimize.ts';
import { EventBoxType } from '../../shared/types/constants.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';
import { compactData, sharedData } from '../../../helpers/_compact.ts';
import { referenceRows } from '../../shared/lookup.ts';
import { RemapPlan } from './_remap.ts';

/**
 * Optimize v4 `Lightshow` schema data.
 */
export function optimizeLightshow(data: ILightshow, options: IOptimizeOptions) {
   const compact = options.fastMode ?? true;
   if (options.deduplicate) {
      const plan = new RemapPlan(data);
      const basic = plan.table('basicEventsData');
      const boosts = plan.table('colorBoostEventsData');
      const waypoints = plan.table('waypointsData');
      const filters = plan.table('indexFilters');
      const colorBoxes = plan.table('lightColorEventBoxes', {
         knownKeys: ['b', 'customData', 'd', 'e', 's', 't', 'w'],
      });
      const colorEvents = plan.table('lightColorEvents', {
         knownKeys: ['b', 'c', 'customData', 'e', 'f', 'p', 'sb', 'sf'],
      });
      const rotationBoxes = plan.table('lightRotationEventBoxes', {
         knownKeys: ['a', 'b', 'customData', 'd', 'e', 'f', 's', 't', 'w'],
      });
      const rotationEvents = plan.table('lightRotationEvents', {
         knownKeys: ['customData', 'd', 'e', 'l', 'p', 'r'],
      });
      const translationBoxes = plan.table('lightTranslationEventBoxes', {
         knownKeys: ['a', 'b', 'customData', 'd', 'e', 'f', 's', 't', 'w'],
      });
      const translationEvents = plan.table('lightTranslationEvents', {
         knownKeys: ['customData', 'e', 'p', 't'],
      });
      const fxBoxes = plan.table('fxEventBoxes', {
         knownKeys: ['b', 'customData', 'd', 'e', 's', 't', 'w'],
      });
      const fxEvents = plan.table('floatFxEvents', {
         knownKeys: ['customData', 'e', 'p', 'v'],
      });

      plan.addRows(data.basicEvents, 'basicEvents', 'i', basic);
      plan.addRows(data.colorBoostEvents, 'colorBoostEvents', 'i', boosts);
      plan.addRows(data.waypoints, 'waypoints', 'i', waypoints);
      const groups = referenceRows(data.eventBoxGroups, 'eventBoxGroups');
      for (let i = 0; i < groups.length; i++) {
         const group = groups[i];
         const groupBoxes = referenceRows(group.e, 'eventBoxGroups[].e');
         let boxes;
         let events;
         switch (group.t) {
            case EventBoxType.COLOR:
               boxes = colorBoxes;
               events = colorEvents;
               break;
            case EventBoxType.ROTATION:
               boxes = rotationBoxes;
               events = rotationEvents;
               break;
            case EventBoxType.TRANSLATION:
               boxes = translationBoxes;
               events = translationEvents;
               break;
            case EventBoxType.FX_FLOAT:
               boxes = fxBoxes;
               events = fxEvents;
               break;
            default:
               // NONE and unknown groups have no known box or event table.
               for (let j = 0; j < groupBoxes.length; j++) {
                  const box = groupBoxes[j];
                  if (filters.has(box.f)) {
                     plan.add(box, 'f', filters);
                  }
               }
               continue;
         }
         for (let j = 0; j < groupBoxes.length; j++) {
            const box = groupBoxes[j];
            plan.add(box, 'f', filters);
            plan.add(box, 'e', boxes);
            plan.addRows(box.l, 'eventBoxGroups[].e[].l', 'i', events);
         }
      }
      plan.apply();
   }

   const shared = compact ? sharedData(data) : null;

   for (let i = 0; i < (data.waypoints?.length ?? 0); i++) {
      const o = data.waypoints![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
         if (o.r !== undefined) o.r = round(o.r, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.waypoints[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.waypoints![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.waypointsData?.length ?? 0); i++) {
      const o = data.waypointsData![i];
      cleanCustomData(
         o.customData!,
         `difficulty.waypointsData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.waypointsData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.basicEvents?.length ?? 0); i++) {
      const o = data.basicEvents![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.basicEvents[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.basicEvents![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.basicEventsData?.length ?? 0); i++) {
      const o = data.basicEventsData![i];
      if (options.floatTrim) {
         if (o.f !== undefined) o.f = round(o.f, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.basicEventsData[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.basicEventsData![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.colorBoostEvents?.length ?? 0); i++) {
      const o = data.colorBoostEvents![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.colorBoostEvents[${i}].customData`,
         options,
      );
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.colorBoostEventsData?.length ?? 0); i++) {
      const o = data.colorBoostEventsData![i];
      cleanCustomData(
         o.customData!,
         `difficulty.colorBoostEventsData[${i}].customData`,
         options,
      );
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.eventBoxGroups?.length ?? 0); i++) {
      const o = data.eventBoxGroups![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
      }
      for (let j = 0; j < (o.e?.length ?? 0); j++) {
         const o2 = o.e![j];
         cleanCustomData(
            o2.customData!,
            `lightshow.eventBoxGroups[${i}].e[${j}].customData`,
            options,
         );
         if (compact && !shared!.has(o2)) {
            o.e![j] = compactData(o2, options);
         } else {
            if (isEmpty(o2.customData!)) {
               delete o2.customData;
            }
            if (options.purgeZeros) purgeZeros(o2);
         }
         for (let k = 0; k < (o2.l?.length ?? 0); k++) {
            const o3 = o2.l![k];
            if (options.floatTrim) {
               if (o3.b !== undefined) o3.b = round(o3.b, options.floatTrim);
            }
            if (compact && !shared!.has(o3)) {
               // Event references do not clean customData in ordinary optimization.
               o2.l![k] = compactData(o3, options, false, false);
            } else if (options.purgeZeros) purgeZeros(o3);
         }
      }
      cleanCustomData(
         o.customData!,
         `difficulty.eventBoxGroups[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.eventBoxGroups![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.indexFilters?.length ?? 0); i++) {
      const o = data.indexFilters![i];
      if (options.floatTrim) {
         if (o.l !== undefined) o.l = round(o.l, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.indexFilters[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.indexFilters![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightColorEventBoxes?.length ?? 0); i++) {
      const o = data.lightColorEventBoxes![i];
      if (options.floatTrim) {
         if (o.s !== undefined) o.s = round(o.s, options.floatTrim);
         if (o.w !== undefined) o.w = round(o.w, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightColorEventBoxes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightColorEventBoxes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightColorEvents?.length ?? 0); i++) {
      const o = data.lightColorEvents![i];
      if (options.floatTrim) {
         if (o.b !== undefined) o.b = round(o.b, options.floatTrim);
         if (o.sb !== undefined) o.sb = round(o.sb, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightColorEvents[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightColorEvents![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightRotationEventBoxes?.length ?? 0); i++) {
      const o = data.lightRotationEventBoxes![i];
      if (options.floatTrim) {
         if (o.s !== undefined) o.s = round(o.s, options.floatTrim);
         if (o.w !== undefined) o.w = round(o.w, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightRotationEventBoxes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightRotationEventBoxes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightRotationEvents?.length ?? 0); i++) {
      const o = data.lightRotationEvents![i];
      if (options.floatTrim) {
         if (o.r !== undefined) o.r = round(o.r, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightRotationEvents[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightRotationEvents![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightTranslationEventBoxes?.length ?? 0); i++) {
      const o = data.lightTranslationEventBoxes![i];
      if (options.floatTrim) {
         if (o.s !== undefined) o.s = round(o.s, options.floatTrim);
         if (o.w !== undefined) o.w = round(o.w, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightTranslationEventBoxes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightTranslationEventBoxes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.lightTranslationEvents?.length ?? 0); i++) {
      const o = data.lightTranslationEvents![i];
      if (options.floatTrim) {
         if (o.t !== undefined) o.t = round(o.t, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.lightTranslationEvents[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.lightTranslationEvents![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.fxEventBoxes?.length ?? 0); i++) {
      const o = data.fxEventBoxes![i];
      if (options.floatTrim) {
         if (o.s !== undefined) o.s = round(o.s, options.floatTrim);
         if (o.w !== undefined) o.w = round(o.w, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.fxEventBoxes[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.fxEventBoxes![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (let i = 0; i < (data.floatFxEvents?.length ?? 0); i++) {
      const o = data.floatFxEvents![i];
      if (options.floatTrim) {
         if (o.v !== undefined) o.v = round(o.v, options.floatTrim);
      }
      cleanCustomData(
         o.customData!,
         `difficulty.floatFxEvents[${i}].customData`,
         options,
      );
      if (compact && !shared!.has(o)) {
         data.floatFxEvents![i] = compactData(o, options);
         continue;
      }
      if (isEmpty(o.customData!)) {
         delete o.customData;
      }
      if (options.purgeZeros) purgeZeros(o);
   }
   for (const o1 of data.basicEventTypesWithKeywords?.d ?? []) {
      if (options.stringTrim && o1.k !== undefined) {
         o1.k = o1.k.trim();
      }
   }
   cleanCustomData(data.customData!, `lightshow.customData`, options);
   if (isEmpty(data.customData!)) {
      delete data.customData;
   }
}
