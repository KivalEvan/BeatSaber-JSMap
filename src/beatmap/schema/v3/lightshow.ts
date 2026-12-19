import type { ILightshow } from './types/lightshow.ts';
import type { IWrapBeatmap } from '../wrapper/types/beatmap.ts';
import { deepCopy } from '../../../utils/misc/json.ts';
import { assembleOwnedBeatmap } from '../wrapper/_ownedBeatmap.ts';
import { FxType } from '../shared/types/constants.ts';
import { deserializeBasicEvent, serializeBasicEvent } from './basicEvent.ts';
import { deserializeColorBoostEvent, serializeColorBoostEvent } from './colorBoostEvent.ts';
import { deserializeFxEventBoxGroup, serializeFxEventBoxGroup } from './fxEventBoxGroup.ts';
import { resolveIndexed } from '../shared/_lookup.ts';
import { serializeLightColorEventBoxGroup } from './lightColorEventBoxGroup.ts';
import { serializeLightRotationEventBoxGroup } from './lightRotationEventBoxGroup.ts';
import type { IDeserializationOptions } from '../shared/types/schema.ts';
import { serializeLightTranslationEventBoxGroup } from './lightTranslationEventBoxGroup.ts';
import type { InferBeatmapDeserializationOptions } from '../shared/types/infer.ts';
import {
   deserializeDirectLightColorEventBoxGroup,
   deserializeDirectLightRotationEventBoxGroup,
   deserializeDirectLightTranslationEventBoxGroup,
} from './_directEventBoxes.ts';

/** Serialize beatmap v3 `Lightshow` object into schema object.
 * @param data The unwrapped beatmap object.
 * @returns The serialized schema object.
 */
export function serializeLightshow(data: IWrapBeatmap): ILightshow {
   const json: Required<ILightshow> = {
      basicBeatmapEvents: data.lightshow.basicEvents.map((x) => {
         return serializeBasicEvent(x);
      }),
      colorBoostBeatmapEvents: data.lightshow.colorBoostEvents.map((x) => {
         return serializeColorBoostEvent(x);
      }),
      lightColorEventBoxGroups: data.lightshow.lightColorEventBoxGroups.map((x) => {
         return serializeLightColorEventBoxGroup(x);
      }),
      lightRotationEventBoxGroups: data.lightshow.lightRotationEventBoxGroups.map((x) => {
         return serializeLightRotationEventBoxGroup(x);
      }),
      lightTranslationEventBoxGroups: data.lightshow.lightTranslationEventBoxGroups.map((x) => {
         return serializeLightTranslationEventBoxGroup(x);
      }),
      vfxEventBoxGroups: [],
      _fxEventsCollection: {
         _fl: [],
         _il: [],
      },
      customData: deepCopy(data.lightshow.customData),
   };
   for (
      const obj of data.lightshow.fxEventBoxGroups.map((x) => {
         return serializeFxEventBoxGroup(x);
      })
   ) {
      json.vfxEventBoxGroups!.push(obj.object);
      for (const box of obj.boxData) {
         obj.object.e!.push(box.data);
         for (const evt of box.eventData) {
            box.data.l!.push(json._fxEventsCollection!._fl!.length);
            json._fxEventsCollection!._fl!.push(evt);
         }
      }
   }
   return json;
}

/** Deserialize schema object into beatmap v3 `Lightshow` object.
 * @param data The serialized schema object.
 * @param options Deserialization polyfills and custom data ownership options.
 * @returns The unwrapped beatmap object.
 * @throws {Error} If an FX event index does not resolve to a row in `_fxEventsCollection._fl`.
 */
export function deserializeLightshow(
   data: ILightshow,
   options?: InferBeatmapDeserializationOptions<'difficulty', 3>,
): IWrapBeatmap {
   const deserializationOptions: IDeserializationOptions = {
      customDataOwnership: options?.customDataOwnership ?? 'copy',
   };
   const fx = data._fxEventsCollection?._fl;
   return assembleOwnedBeatmap({
      version: 3,
      filename: options?.filename,
      lightshowFilename: options?.lightshowFilename,
      difficulty: {},
      lightshow: {
         basicEvents: data.basicBeatmapEvents?.map((x) => {
            return deserializeBasicEvent(x, deserializationOptions);
         }),
         colorBoostEvents: data.colorBoostBeatmapEvents?.map((x) => {
            return deserializeColorBoostEvent(x, deserializationOptions);
         }),
         lightColorEventBoxGroups: data.lightColorEventBoxGroups?.map((x) => {
            return deserializeDirectLightColorEventBoxGroup(x, deserializationOptions);
         }),
         lightRotationEventBoxGroups: data.lightRotationEventBoxGroups?.map((x) => {
            return deserializeDirectLightRotationEventBoxGroup(x, deserializationOptions);
         }),
         lightTranslationEventBoxGroups: data.lightTranslationEventBoxGroups?.map(
            (x) => {
               return deserializeDirectLightTranslationEventBoxGroup(x, deserializationOptions);
            },
         ),
         fxEventBoxGroups: data.vfxEventBoxGroups?.map((obj) =>
            deserializeFxEventBoxGroup({
               object: { ...obj, t: FxType.FLOAT },
               boxData: obj.e?.map((box) => ({
                  data: box,
                  eventData: box.l?.map((idx) => {
                     return resolveIndexed(fx, idx, '_fxEventsCollection._fl');
                  }) ?? [],
               })) ?? [],
            }, deserializationOptions)
         ),
         customData: data.customData,
      },
   }, deserializationOptions);
}
