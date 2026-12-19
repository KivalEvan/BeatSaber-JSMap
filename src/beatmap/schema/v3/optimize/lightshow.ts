import { compactData, sharedData } from '../../../helpers/_compact.ts';
import { round } from '../../../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../../../mapping/types/optimize.ts';
import { cleanCustomData, purgeZeros } from '../../../helpers/optimize.ts';
import type { ILightshow } from '../types/lightshow.ts';
import { isEmpty } from '../../../../utils/misc/json.ts';

/**
 * Optimize v3 `Lightshow` schema data.
 *
 * @throws {Error} If `options.throwNullish` is enabled and custom data cleanup finds
 * an unexpected `null` value, `undefined` array element, or hole in an array.
 */
export function optimizeLightshow(data: ILightshow, options: IOptimizeOptions) {
   const compact = options.fastMode ?? true;
   const shared = compact ? sharedData(data) : null;
   // deno-lint-ignore no-explicit-any
   const d = data as Record<string, any>;
   for (let i1 = 0; i1 < d.basicBeatmapEvents!.length; i1++) {
      const o1 = d.basicBeatmapEvents[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.f = round(o1.f, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `lightshow.basicBeatmapEvents[${i1}].customData`,
         options,
      );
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
         `lightshow.colorBoostBeatmapEvents[${i1}].customData`,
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
               `lightshow.lightColorEventBoxGroups[${i1}].e[${i2}].e[${i3}].customData`,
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
            `lightshow.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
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
            `lightshow.lightColorEventBoxGroups[${i1}].e[${i2}].customData`,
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
         `lightshow.lightColorEventBoxGroups[${i1}].customData`,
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
               `lightshow.lightRotationEventBoxGroups[${i3}].e[${i2}].l[${i3}].customData`,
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
            `lightshow.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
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
            `lightshow.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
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
         `lightshow.lightRotationEventBoxGroups[${i1}].customData`,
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
               `lightshow.lightTranslationEventBoxGroups[${i1}].e[${i2}].l[${i3}].customData`,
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
            `lightshow.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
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
            `lightshow.lightTranslationEventBoxGroups[${i1}].e[${i2}].customData`,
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
         `lightshow.lightTranslationEventBoxGroups[${i1}].customData`,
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
   for (let i1 = 0; i1 < d.vfxEventBoxGroups!.length; i1++) {
      const o1 = d.vfxEventBoxGroups[i1];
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
         cleanCustomData(
            o2.f.customData!,
            `lightshow.lightRotationEventBoxGroups[${i2}].e[${i2}].customData`,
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
            `lightshow.vfxEventBoxGroups[${i1}].e[${i2}].customData`,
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
         `lightshow.vfxEventBoxGroups[${i1}].customData`,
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
   for (let i1 = 0; i1 < d._fxEventsCollection._fl!.length; i1++) {
      const o1 = d._fxEventsCollection._fl[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
         o1.v = round(o1.v, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `lightshow._fxEventsCollection._fl[${i1}].customData`,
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
   for (let i1 = 0; i1 < d._fxEventsCollection._il!.length; i1++) {
      const o1 = d._fxEventsCollection._il[i1];
      if (options.floatTrim) {
         o1.b = round(o1.b, options.floatTrim);
      }
      cleanCustomData(
         o1.customData!,
         `lightshow._fxEventsCollection._il[${i1}].customData`,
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
   cleanCustomData(d.customData!, `lightshow.customData`, options);
   if (isEmpty(d.customData!)) {
      delete d.customData;
   }
}
