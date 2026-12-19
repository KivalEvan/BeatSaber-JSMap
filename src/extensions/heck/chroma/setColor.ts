import { getLogger } from '../../../logger.ts';
import { convertColorType } from '../../../utils/colors/convertor.ts';
import { lerpColor } from '../../../utils/colors/helpers.ts';
import { normalize } from '../../../utils/math/helpers.ts';
import { settings } from './settings.ts';
import type {
   IChromaObject,
   ISetColorGradientOptions,
   ISetColorOptions,
   ISetColorRangeOptions,
} from './types/colors.ts';

function tag(name: string): string[] {
   return ['ext', 'chroma', 'color', name];
}

/** @throws {Error} If a hexadecimal string is invalid or a tagged color lacks three numeric channels. */
export function setColor<T extends Pick<IChromaObject, 'customData'>>(
   objects: T[],
   options: ISetColorOptions,
): void {
   const opt: Required<ISetColorOptions> = {
      color: options.color,
      colorType: options.colorType ?? (settings.colorType || 'hsva'),
   };
   const color = convertColorType(opt.color, opt.colorType);
   objects.forEach((obj) => {
      obj.customData.color = color;
   });
}

/**
 * @throws {Error} If there are objects to color and either endpoint is an invalid
 * hexadecimal string or a tagged color that lacks three numeric channels.
 */
export function setColorGradient<
   T extends Pick<IChromaObject, 'time' | 'customData'>,
>(objects: T[], options: ISetColorGradientOptions) {
   const logger = getLogger();

   if (!objects.length) {
      logger?.tWarn(tag('setColorGradient'), 'No object(s) received.');
      return;
   }
   const opt: Required<ISetColorGradientOptions> = {
      offsetStart: options.offsetStart,
      offsetEnd: options.offsetEnd,
      colorStart: options.colorStart,
      colorEnd: options.colorEnd,
      colorType: options.colorType ?? 'rgba',
      easingColor: options.easingColor ??
         function (x: number) {
            return x;
         },
   };
   let startTime = objects[0].time;
   let endTime = objects.at(-1)!.time;
   for (let i = 0, length = objects.length; i < length; i++) {
      if (!(i in objects)) continue;
      const { time } = objects[i];
      if (time < startTime) startTime = time;
      if (time > endTime) endTime = time;
   }
   startTime += opt.offsetStart;
   endTime += opt.offsetEnd;
   for (let i = 0, length = objects.length; i < length; i++) {
      if (!(i in objects)) continue;
      const obj = objects[i];
      const norm = normalize(obj.time, startTime, endTime);
      const color = lerpColor(
         opt.colorStart,
         opt.colorEnd,
         opt.easingColor(norm),
         opt.colorType,
      );
      obj.customData.color = color;
   }
}

/**
 * @throws {Error} If there are objects to color and either endpoint is an invalid
 * hexadecimal string or a tagged color that lacks three numeric channels.
 */
export function setColorRandom<
   T extends Pick<IChromaObject, 'time' | 'customData'>,
>(objects: T[], options: ISetColorRangeOptions) {
   const opt: Required<ISetColorRangeOptions> = {
      offsetStart: options.offsetStart,
      offsetEnd: options.offsetEnd,
      color1: options.color1,
      color2: options.color2,
      colorType: options.colorType ?? 'rgba',
   };
   let random = 0;
   let prevTime = 0;
   for (let i = 0, l = objects.length; i < l; i++) {
      if (objects[i].time > prevTime + 0.001) {
         random = Math.random();
      }
      const color = lerpColor(opt.color1, opt.color2, random, opt.colorType);
      objects[i].customData._color = color;
      prevTime = objects[i].time;
   }
}
