import type { IChromaLightGradient } from '../schema/v2/types/custom/chroma.ts';
import type { IWrapBeatmapSubset } from '../schema/wrapper/types/beatmap.ts';
import type { Easings } from '../../types/easings.ts';
import { lerpColor } from '../../utils/colors/helpers.ts';
import { EasingsFn } from '../../utils/math/easings.ts';
import { normalize } from '../../utils/math/helpers.ts';
import { getLogger } from '../../logger.ts';

function tag(name: string): string[] {
   return ['convert', name];
}

function isLightGradient(obj: unknown): obj is IChromaLightGradient {
   return (
      typeof obj === 'object' &&
      obj != null &&
      '_startColor' in obj &&
      '_endColor' in obj
   );
}

/**
 * Convert a Chroma light gradient to transition events in place.
 * This conversion is not fully tested and may change lightshow effects.
 *
 * @example
 * ```ts
 * import { chromaLightGradientToVanillaGradient, wrapper } from '@kvl/bsmap';
 *
 * const beatmap = wrapper.createBeatmap({
 *    version: 2,
 *    lightshow: { basicEvents: [{
 *       time: 4, type: 0, value: 1,
 *       customData: { _lightGradient: {
 *          _duration: 2, _startColor: [1, 0, 0, 1], _endColor: [0, 0, 1, 1],
 *       } },
 *    }] },
 * });
 * chromaLightGradientToVanillaGradient(beatmap);
 * console.log(beatmap.lightshow.basicEvents.length); // 2
 * ```
 *
 * @throws {Error} If interpolation cannot parse a gradient color.
 * @throws {TypeError} If interpolation calls an unknown easing function.
 */
export function chromaLightGradientToVanillaGradient<
   T extends IWrapBeatmapSubset<'basicEvents'>,
>(data: T): T {
   const logger = getLogger();

   logger?.tWarn(
      tag('chromaLightGradientToVanillaGradient'),
      'Converting chroma light gradient is not fully tested and may break certain lightshow effect!',
   );

   const events = data.lightshow.basicEvents;
   const newEvents: T['lightshow']['basicEvents'] = [];
   for (let curr = 0, len = events.length; curr < len; curr++) {
      const ev = events[curr];
      if (isLightGradient(ev.customData._lightGradient)) {
         const eventInGradient = [] as typeof events;
         for (let next = curr + 1; next < len; next++) {
            if (ev.type !== events[next].type) {
               continue;
            }
            if (
               ev.time + ev.customData._lightGradient._duration >=
                  events[next].time
            ) {
               eventInGradient.push(events[next]);
            }
         }
         if (eventInGradient.length) {
            ev.customData._color = ev.customData._lightGradient._startColor;
            ev.customData._easing = ev.customData._lightGradient._easing;
            ev.value = ev.value >= 1 && ev.value <= 4 ? 1 : ev.value >= 5 && ev.value <= 8 ? 5 : 9;
            const easing = EasingsFn[
               (ev.customData._lightGradient._easing as Easings) ??
                  'easeLinear'
            ];
            let hasOff = false;
            let previousEvent: T['lightshow']['basicEvents'][number] = ev;
            for (const eig of eventInGradient) {
               if (
                  !hasOff &&
                  eig.time >
                     ev.time + ev.customData._lightGradient._duration - 0.001
               ) {
                  newEvents.push({
                     time: ev.time +
                        ev.customData._lightGradient._duration -
                        0.001,
                     type: ev.type,
                     value: ev.value >= 1 && ev.value <= 4
                        ? 4
                        : ev.value >= 5 && ev.value <= 8
                        ? 8
                        : 12,
                     floatValue: 1,
                     customData: {
                        _color: ev.customData._lightGradient._endColor,
                     },
                  });
               } else {
                  eig.value = hasOff
                     ? eig.value >= 1 && eig.value <= 4
                        ? 1
                        : eig.value >= 5 && eig.value <= 8
                        ? 5
                        : 9
                     : eig.value >= 1 && eig.value <= 4
                     ? 4
                     : eig.value >= 5 && eig.value <= 8
                     ? 8
                     : 12;
                  eig.customData!._color = lerpColor(
                     ev.customData._lightGradient._startColor,
                     ev.customData._lightGradient._endColor,
                     easing(
                        normalize(
                           eig.time,
                           ev.time,
                           ev.time + ev.customData._lightGradient._duration,
                        ),
                     ),
                     'rgba',
                  );
                  if (eig.value === 0) {
                     if (eig.customData['_color']) {
                        delete eig.customData['_color'];
                     }
                     if (!hasOff) {
                        newEvents.push({
                           time: eig.time - 0.001,
                           type: ev.type,
                           value: previousEvent.value >= 1 &&
                                 previousEvent.value <= 4
                              ? 4
                              : previousEvent.value >= 5 &&
                                    previousEvent.value <= 8
                              ? 8
                              : 12,
                           floatValue: 1,
                           customData: {
                              _color: lerpColor(
                                 ev.customData._lightGradient._startColor,
                                 ev.customData._lightGradient._endColor,
                                 easing(
                                    normalize(
                                       eig.time - 0.001,
                                       ev.time,
                                       ev.time +
                                          ev.customData._lightGradient._duration,
                                    ),
                                 ),
                                 'rgba',
                              ),
                           },
                        });
                     }
                     hasOff = true;
                  } else {
                     hasOff = false;
                  }
               }
               previousEvent = eig;
            }
            if (ev.customData['_lightGradient']) {
               delete ev.customData['_lightGradient'];
            }
         } else {
            ev.customData._color = ev.customData._lightGradient._startColor;
            ev.customData._easing = ev.customData._lightGradient._easing;
            ev.value = ev.value >= 1 && ev.value <= 4 ? 1 : ev.value >= 5 && ev.value <= 8 ? 5 : 9;
            newEvents.push({
               time: ev.time + ev.customData._lightGradient._duration,
               type: ev.type,
               value: ev.value >= 1 && ev.value <= 4 ? 4 : ev.value >= 5 && ev.value <= 8 ? 8 : 12,
               floatValue: 1,
               customData: {
                  _color: ev.customData._lightGradient._endColor,
               },
            });
            if (ev.customData['_lightGradient']) {
               delete ev.customData['_lightGradient'];
            }
         }
      }
      newEvents.push(ev);
   }
   data.lightshow.basicEvents = newEvents;
   return data;
}
