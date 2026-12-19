import type { ColorArray, ColorInput, ColorObject, ColorType, IColor } from '../../types/colors.ts';
import { radToDeg } from '../math/trigonometry.ts';
import { hexToDec, isHex } from '../misc/helpers.ts';

/**
 * Return RGBA color array from input.
 *
 * @example
 * ```ts
 * import { colorFrom } from '@kvl/bsmap/utils/colors';
 *
 * colorFrom('#ff0000'); // [1, 0, 0]
 * ```
 */
export function colorFrom(
   r: number,
   g: number,
   b: number,
   a?: number,
): ColorArray;
export function colorFrom(
   r: number,
   g: number,
   b: number,
   a: number,
   type: 'rgba',
): Required<ColorArray>;
export function colorFrom(
   r: number,
   g: number,
   b: number,
   a: number,
   type: 'rgba255',
): Required<ColorArray>;
export function colorFrom(
   h: number,
   s: number,
   v: number,
   a: number,
   type: 'hsva',
): Required<ColorArray>;
export function colorFrom(
   r: number,
   g: number,
   b: number,
   type: 'rgba',
): ColorArray;
export function colorFrom(
   r: number,
   g: number,
   b: number,
   type: 'rgba255',
): ColorArray;
export function colorFrom(
   h: number,
   s: number,
   v: number,
   type: 'hsva',
): ColorArray;
export function colorFrom(value: number): ColorArray;
export function colorFrom(value: number, normalise255?: boolean): ColorArray;
export function colorFrom(value: number, alpha: number): Required<ColorArray>;
/** @throws {Error} If `hex` is not a valid hexadecimal color. */
export function colorFrom(hex: string): ColorArray;
/** @throws {Error} If any of the first three channels is missing or nonnumeric. */
export function colorFrom(color: (number | undefined)[]): ColorArray;
/** @throws {Error} If any of the first three channels is missing or nonnumeric. */
export function colorFrom(
   color: (number | undefined)[],
   type: 'rgba',
): ColorArray;
/** @throws {Error} If any of the first three channels is missing or nonnumeric. */
export function colorFrom(
   color: (number | undefined)[],
   type: 'rgba255',
): ColorArray;
/** @throws {Error} If any of the first three channels is missing or nonnumeric. */
export function colorFrom(
   color: (number | undefined)[],
   type: 'hsva',
): ColorArray;
/** @throws {Error} If the tagged color lacks a supported type or three numeric channels. */
export function colorFrom(color: ColorObject): ColorArray;
/** @throws {Error} If any RGB channel is missing or nonnumeric. */
export function colorFrom(color: IColor): ColorArray;
/** @throws {Error} If the input is unsupported, has invalid hex digits or lacks numeric channels. */
export function colorFrom(): ColorArray {
   const args = arguments;
   if (
      typeof args[0] === 'number' &&
      typeof args[1] === 'number' &&
      typeof args[2] === 'number'
   ) {
      let val: ColorArray = [args[0], args[1], args[2]];
      if (typeof args[3] === 'number') {
         val.push(args[3]);
      }
      if (typeof args[3] === 'string') {
         if (args[3] === 'hsva') {
            val = convertColorType(val, 'hsva');
         }
         if (args[3] === 'rgba255') {
            val = convertColorType(val, 'rgba255');
         }
      }
      if (typeof args[4] === 'string') {
         if (args[4] === 'hsva') {
            val = convertColorType(val, 'hsva');
         }
         if (args[4] === 'rgba255') {
            val = convertColorType(val, 'rgba255');
         }
      }
      return val;
   }
   if (typeof args[0] === 'number') {
      if (typeof args[1] === 'boolean' && args[1]) {
         return [args[0] / 255, args[0] / 255, args[0] / 255];
      }
      if (typeof args[1] === 'number') {
         return [args[0], args[0], args[0], args[1]];
      }
      return [args[0], args[0], args[0]];
   }
   if (typeof args[0] === 'string') {
      return hexToRgba(args[0]);
   }
   if (Array.isArray(args[0])) {
      const ary = args[0];
      let val: ColorArray = [ary[0], ary[1], ary[2]];
      for (let i = 0; i < val.length; i++) {
         if (typeof val[i] !== 'number') {
            throw new Error(
               'Unable to parse color; array contain undefined or non-numeric value',
            );
         }
      }
      if (typeof ary[3] === 'number') {
         val.push(ary[3]);
      }
      if (typeof args[1] === 'string') {
         if (args[1] === 'hsva') {
            val = convertColorType(val, 'hsva');
         }
         if (args[1] === 'rgba255') {
            val = convertColorType(val, 'rgba255');
         }
      }
      return val;
   }
   if (typeof args[0] === 'object') {
      const obj: IColor | ColorObject = args[0];
      if ('type' in obj) {
         switch (obj.type) {
            case 'hsva':
               return colorFrom(obj.value, 'hsva');
            case 'rgba':
               return colorFrom(obj.value, 'rgba');
            case 'rgba255':
               return colorFrom(obj.value, 'rgba255');
         }
      }
      if ('r' in obj && 'g' in obj && 'b' in obj) {
         const val: ColorArray = [obj.r, obj.g, obj.b];
         for (let i = 0; i < val.length; i++) {
            if (typeof val[i] !== 'number') {
               throw new Error(
                  'Unable to parse color; array contain undefined or non-numeric value',
               );
            }
         }
         if (typeof obj.a === 'number') {
            val.push(obj.a);
         }
         return val;
      }
   }

   throw new Error('Unable to parse color; input is invalid');
}

/**
 * Convert color input to color object.
 *
 * @throws {Error} If a hexadecimal string is invalid or a tagged color lacks three numeric channels.
 *
 * @example
 * ```ts
 * import { toColorObject } from '@kvl/bsmap/utils/colors';
 *
 * const color1 = toColorObject([0, 1, 1]); // { r: 0, g: 1, b: 1 }
 * const color2 = toColorObject([0, 1, 1], true); // { r: 0, g: 1, b: 1, a: 1 }
 * ```
 */
export function toColorObject(
   color: ColorInput | IColor,
   ensureAlpha?: boolean,
): IColor;
/** @throws {Error} If a hexadecimal string is invalid or a tagged color lacks three numeric channels. */
export function toColorObject(
   color: ColorInput | IColor,
   ensureAlpha: true,
): Required<IColor>;
export function toColorObject(
   color: ColorInput | IColor,
   ensureAlpha?: boolean,
): IColor {
   if (Array.isArray(color)) {
      const result: IColor = { r: color[0], g: color[1], b: color[2] };
      if (typeof color[3] === 'number') result.a = color[3];
      if (ensureAlpha) {
         result.a ??= 1;
      }
      return result;
   }
   if (typeof color === 'string') {
      return toColorObject(colorFrom(color), ensureAlpha);
   }
   if ('type' in color) {
      return toColorObject(colorFrom(color), ensureAlpha);
   }
   const newColor: IColor = { r: color.r, g: color.g, b: color.b };
   if (typeof color.a === 'number') newColor.a = color.a;
   if (ensureAlpha) {
      newColor.a ??= 1;
   }
   return newColor;
}

/**
 * Convert color input to standard hex string.
 *
 * @throws {Error} If a hexadecimal string is invalid or a tagged color lacks three numeric channels.
 *
 * @example
 * ```ts
 * import { colorToHex } from '@kvl/bsmap/utils/colors';
 *
 * const hex = colorToHex([0, 1, 1]); // '#00ffff'
 * ```
 */
export function colorToHex(color: ColorInput | IColor): string {
   const obj: IColor = toColorObject(color);
   let max = 1;
   for (const c in obj) {
      max = Math.max(Math.abs(obj[c as keyof IColor]!), max);
   }
   for (const c in obj) {
      obj[c as keyof IColor] = cDenorm(obj[c as keyof IColor]! / max);
   }
   return `#${compToHex(obj.r)}${compToHex(obj.g)}${compToHex(obj.b)}${
      typeof obj.a === 'number' ? compToHex(obj.a) : ''
   }`;
}

/**
 * Convert hex string to RGBA array.
 *
 * @throws {Error} If `hex` contains a nonhexadecimal character or has a length other than 3, 4, 6
 * or 8 after trimming whitespace and removing an optional leading `#`.
 *
 * @example
 * ```ts
 * import { hexToRgba } from '@kvl/bsmap/utils/colors';
 *
 * const rgba = hexToRgba('#00ffff'); // [0, 1, 1]
 * ```
 */
export function hexToRgba(hex: string): ColorArray {
   hex = hex.trim();
   if (hex.startsWith('#')) {
      hex = hex.substring(1);
   }
   if (!isHex(hex)) {
      throw new Error('Not valid hexadecimal');
   }
   let result: ColorArray = [0, 0, 0];

   if (hex.length === 3 || hex.length === 4) {
      result = [
         cNorm(hexToDec(hex.slice(0, 1) + hex.slice(0, 1))),
         cNorm(hexToDec(hex.slice(1, 2) + hex.slice(1, 2))),
         cNorm(hexToDec(hex.slice(2, 3) + hex.slice(2, 3))),
      ];
      if (hex.length === 4) {
         result.push(cNorm(hexToDec(hex.slice(3, 4) + hex.slice(3, 4))));
      }
   } else if (hex.length === 6 || hex.length === 8) {
      result = [
         cNorm(hexToDec(hex.slice(0, 2))),
         cNorm(hexToDec(hex.slice(2, 4))),
         cNorm(hexToDec(hex.slice(4, 6))),
      ];
      if (hex.length === 8) {
         result.push(cNorm(hexToDec(hex.slice(6, 8))));
      }
   } else {
      throw new Error('Not valid colour hexadecimal');
   }
   return result;
}

/**
 * Convert color input to standard RGBA array.
 *
 * @throws {Error} If a hexadecimal string is invalid or a tagged color lacks three numeric channels.
 *
 * @example
 * ```ts
 * import { convertColorType } from '@kvl/bsmap/utils/colors';
 *
 * const rgba = convertColorType([30, 0.75, 1], 'hsva')
 * ```
 *
 * Default color output type is RGBA unless specified otherwise.
 */
export function convertColorType(
   color: ColorInput | IColor,
   type: ColorType = 'rgba',
   output: 'rgba' | 'hsva' = 'rgba',
): ColorArray {
   if (typeof color === 'string') {
      const temp = hexToRgba(color);
      if (output === 'hsva') {
         return rgbaToHsva(temp);
      }
      return temp;
   } else if (Array.isArray(color)) {
      if (type === 'hsva') {
         return output === 'hsva' ? ([...color] satisfies ColorArray) : hsvaToRgba(color);
      }
      let temp: ColorArray;
      if (type === 'rgba255') {
         const length = color.length;
         temp = new Array<number>(length) as ColorArray;
         for (let i = 0; i < length; i++) {
            if (i in color) temp[i] = cNorm(color[i]!);
         }
      } else {
         temp = [...color] satisfies ColorArray;
      }
      return output === 'hsva' ? rgbaToHsva(temp) : temp;
   } else {
      if ('type' in color) {
         let temp;
         switch (color.type) {
            case 'hsva':
               temp = colorFrom(color.value, 'hsva');
               break;
            case 'rgba':
               temp = colorFrom(color.value, 'rgba');
               break;
            case 'rgba255':
               temp = colorFrom(color.value, 'rgba255');
         }
         return output === 'hsva' ? rgbaToHsva(temp) : temp;
      } else {
         const temp: ColorArray = [color.r, color.g, color.b];
         if (typeof color.a === 'number') {
            temp.push(color.a);
         }
         return output === 'hsva' ? rgbaToHsva(temp) : temp;
      }
   }
}

/**
 * Convert RGBA value to HSVA array.
 *
 * @example
 * ```ts
 * import { rgbaToHsva } from '@kvl/bsmap/utils/colors';
 *
 * rgbaToHsva([1, 0, 0]); // [0, 1, 1]
 * ```
 */
export function rgbaToHsva(
   r: number,
   g: number,
   b: number,
   a?: number,
): ColorArray;
export function rgbaToHsva(color: ColorArray): ColorArray;
export function rgbaToHsva(
   r: number | ColorArray,
   g?: number,
   b?: number,
   a?: number,
): ColorArray {
   if (Array.isArray(r)) {
      a = r[3];
      b = r[2]!;
      g = r[1]!;
      r = r[0]!;
   }
   (r = r!), (g = g!), (b = b!);
   let h = 0;
   const max = Math.max(r, g, b);
   const min = Math.min(r, g, b);
   const d = max - min;
   const s = max === 0 ? 0 : d / max;
   const v = max;

   switch (max) {
      case min:
         break;
      case r:
         h = g - b + d * (g < b ? 6 : 0);
         h /= 6 * d;
         break;
      case g:
         h = b - r + d * 2;
         h /= 6 * d;
         break;
      case b:
         h = r - g + d * 4;
         h /= 6 * d;
         break;
   }
   const result: ColorArray = [h * 360, s, v];
   if (typeof a === 'number') result.push(a);
   return result;
}

/**
 * Convert HSVA value to RGBA array.
 *
 * @example
 * ```ts
 * import { hsvaToRgba } from '@kvl/bsmap/utils/colors';
 *
 * hsvaToRgba([120, 1, 1]); // [0, 1, 0]
 * ```
 */
export function hsvaToRgba(
   hue: number,
   saturation: number,
   value: number,
   alpha?: number,
): ColorArray;
export function hsvaToRgba(color: ColorArray): ColorArray;
export function hsvaToRgba(
   hue: number | ColorArray,
   saturation?: number,
   value?: number,
   alpha?: number,
): ColorArray {
   if (Array.isArray(hue)) {
      alpha = hue[3];
      value = hue[2]!;
      saturation = hue[1]!;
      hue = hue[0]!;
   }
   (hue = hue! / 360), (saturation = saturation!), (value = value!);
   if (hue < 0) {
      hue += Math.abs(Math.floor(hue));
   }
   let r = 0,
      g = 0,
      b = 0;
   const i = Math.floor(hue * 6);
   const f = hue * 6 - i;
   const p = value * (1 - saturation);
   const q = value * (1 - f * saturation);
   const t = value * (1 - (1 - f) * saturation);
   switch (i % 6) {
      case 0:
         (r = value), (g = t), (b = p);
         break;
      case 1:
         (r = q), (g = value), (b = p);
         break;
      case 2:
         (r = p), (g = value), (b = t);
         break;
      case 3:
         (r = p), (g = q), (b = value);
         break;
      case 4:
         (r = t), (g = p), (b = value);
         break;
      case 5:
         (r = value), (g = p), (b = q);
         break;
   }
   const result: ColorArray = [r, g, b];
   if (typeof alpha === 'number') result.push(alpha);
   return result;
}

// https://www.easyrgb.com/ with Adobe RGB reference value
/**
 * @example
 * ```ts
 * import { rgbaToLabA } from '@kvl/bsmap/utils/colors';
 *
 * rgbaToLabA([0, 0, 0]); // [0, 0, 0]
 * ```
 */
export function rgbaToLabA(rgbaAry: ColorArray): ColorArray {
   let r = rgbaAry[0],
      g = rgbaAry[1],
      b = rgbaAry[2],
      x: number,
      y: number,
      z: number;

   r = r > 0.04045 ? Math.pow((r + 0.055) / 1.055, 2.4) : r / 12.92;
   g = g > 0.04045 ? Math.pow((g + 0.055) / 1.055, 2.4) : g / 12.92;
   b = b > 0.04045 ? Math.pow((b + 0.055) / 1.055, 2.4) : b / 12.92;

   x = (r * 0.4124 + g * 0.3576 + b * 0.1805) / 0.95047;
   y = (r * 0.2126 + g * 0.7152 + b * 0.0722) / 1.0;
   z = (r * 0.0193 + g * 0.1192 + b * 0.9505) / 1.08883;

   x = x > 0.008856 ? Math.pow(x, 1 / 3) : 7.787 * x + 16 / 116;
   y = y > 0.008856 ? Math.pow(y, 1 / 3) : 7.787 * y + 16 / 116;
   z = z > 0.008856 ? Math.pow(z, 1 / 3) : 7.787 * z + 16 / 116;

   const result: ColorArray = [116 * y - 16, 500 * (x - y), 200 * (y - z)];
   if (typeof rgbaAry[3] === 'number') result.push(rgbaAry[3]);
   return result;
}

/**
 * Convert LAB to Hue
 *
 * @example
 * ```ts
 * import { labToHue } from '@kvl/bsmap/utils/colors';
 *
 * labToHue(1, 0); // 0
 * ```
 */
export function labToHue(a: number, b: number): number {
   let bias = 0;
   if (a >= 0 && b === 0) return 0;
   if (a < 0 && b === 0) return 180;
   if (a === 0 && b > 0) return 90;
   if (a === 0 && b < 0) return 270;
   if (a > 0 && b > 0) bias = 0;
   if (a < 0) bias = 180;
   if (a > 0 && b < 0) bias = 360;
   return radToDeg(Math.atan(b / a)) + bias;
}

function compToHex(c: number): string {
   const hex = c.toString(16);
   return hex.length === 1 ? '0' + hex : hex;
}

function cDenorm(c: number): number {
   return Math.round(c * 255);
}

function cNorm(c: number): number {
   return c / 255;
}
