import type {
   BaseModifier,
   PointDefinition1Base,
   PointDefinition3Base,
   PointDefinition4Base,
} from '../../beatmap/schema/shared/types/custom/heck.ts';
import type { ColorArray } from '../../types/colors.ts';
import type { Easings } from '../../types/easings.ts';
import type { Vector2, Vector3, Vector4 } from '../../types/vector.ts';
import { EasingsFn } from '../../utils/math/easings.ts';
import { clamp } from '../../utils/math/helpers.ts';

/**
 * Convert a boolean, number or case-insensitive `"true"` or `"false"` string to a boolean.
 *
 * @throws {TypeError} If the string is unrecognized or the input has another type.
 */
export function fixBoolean(value: unknown): boolean;
/**
 * Convert a boolean or number, or parse a string using the default for unrecognized strings.
 *
 * @throws {TypeError} If the input has any other type, including `undefined`.
 */
export function fixBoolean(value: unknown, defaultValue: boolean): boolean;
/** @throws {TypeError} If the input cannot be interpreted as a boolean. */
export function fixBoolean(value: unknown, defaultValue?: boolean): boolean {
   switch (typeof value) {
      case 'boolean':
         return value;
      case 'number':
         if (value) return true;
         return false;
      case 'string': {
         const lowerCaseValue = value.toLowerCase();
         if (lowerCaseValue === 'true') return true;
         if (lowerCaseValue === 'false') return false;
         if (typeof defaultValue === 'boolean') return defaultValue;
         throw new TypeError(`Could not evaluate boolean for ${value}`);
      }
      default:
         throw new TypeError(`Could not determine type of value ${value}`);
   }
}

/**
 * Round a number or parse the integer prefix of a string.
 *
 * @throws {TypeError} If the input has another type or the result is not finite.
 */
export function fixInt<T extends number>(value: unknown): T;
/**
 * Round a number or parse a string, using the default for `undefined` or a nonfinite result.
 *
 * @throws {TypeError} If the default is not an integer or the input has another type.
 */
export function fixInt<T extends number>(value: unknown, defaultValue: T): T;
/**
 * Keep integers in `range`. Otherwise use the numeric default or clamp to the supplied bounds.
 * For `undefined` or a nonfinite result, use the numeric default or the first bound.
 *
 * @throws {TypeError} If a default, bound or range entry is not an integer, or the input
 * is anything other than a number, a string or `undefined`.
 */
export function fixInt<T extends number>(
   value: unknown,
   defaultValue: T | [T, T],
   range: T[],
): T;
/** @throws {TypeError} If the value, default or range cannot produce an integer. */
export function fixInt<T extends number>(
   value: unknown,
   defaultValue?: T | [T, T],
   range?: T[],
): T {
   if (typeof defaultValue === 'number' && !Number.isInteger(defaultValue)) {
      throw new TypeError(`Default value must be integer; received ${defaultValue}`);
   }
   if (
      Array.isArray(defaultValue) &&
      defaultValue.some((dv) => !Number.isInteger(dv))
   ) {
      throw new TypeError(
         `Default value in array must be integer; received ${defaultValue}`,
      );
   }
   if (range && range.some((n) => !Number.isInteger(n))) {
      throw new TypeError(`Range value must be integer; received ${range}`);
   }
   if (value === undefined && defaultValue !== undefined) {
      return Array.isArray(defaultValue) ? defaultValue[0] : defaultValue;
   }
   if (typeof value === 'boolean') {
      throw new TypeError('Could not evaluate float value from boolean');
   }
   if (typeof value !== 'number' && typeof value !== 'string') {
      throw new TypeError(`Could not determine type of value ${value}`);
   }
   const integer = (typeof value === 'number' ? Math.round(value) : parseInt(value)) as T;
   if (!Number.isFinite(integer)) {
      if (typeof defaultValue === 'number') return defaultValue;
      if (Array.isArray(defaultValue)) return defaultValue[0];
      throw new TypeError(`Could not evaluate number for ${value}`);
   }
   if (!range || range.includes(integer)) return integer;
   if (typeof defaultValue === 'number') return defaultValue;
   const [min, max] = defaultValue ?? [range.at(0) ?? 0, range.at(-1) ?? 0];
   return clamp(integer, min, max) as T;
}

/**
 * Read a number or parse the numeric prefix of a string.
 *
 * @throws {TypeError} If the input has another type or the result is not finite.
 */
export function fixFloat(value: unknown): number;
/**
 * Read a number or parse a string, falling back to the default for invalid input.
 *
 * @throws {TypeError} If the default is not finite.
 */
export function fixFloat(value: unknown, defaultValue: number): number;
/**
 * Clamp a finite result to the supplied bounds. Invalid input returns the default unchanged.
 *
 * @throws {TypeError} If the default is not finite.
 */
export function fixFloat(
   value: unknown,
   defaultValue: number,
   min: number,
   max: number,
): number;
/** @throws {TypeError} If a non-finite default is supplied or the value cannot be repaired. */
export function fixFloat(
   value: unknown,
   defaultValue?: number,
   min?: number,
   max?: number,
): number {
   if (typeof defaultValue === 'number' && !Number.isFinite(defaultValue)) {
      throw new TypeError('Default value must be finite');
   }
   switch (typeof value) {
      case 'number':
      case 'string': {
         const float = typeof value === 'number' ? value : parseFloat(value);
         if (!Number.isFinite(float)) {
            if (typeof defaultValue === 'number') return defaultValue;
            throw new TypeError(`Could not evaluate number for ${value}`);
         }
         if (typeof min === 'number' && typeof max === 'number') {
            return clamp(float, min, max);
         }
         return float;
      }
      case 'boolean':
         if (typeof defaultValue === 'number') {
            return defaultValue;
         }
         throw new TypeError('Could not evaluate float value from boolean');
      default:
         if (typeof defaultValue === 'number') {
            return defaultValue;
         }
         throw new TypeError(`Could not determine type of value ${value}`);
   }
}

/**
 * Keep a string or convert a number to a string.
 *
 * @throws {TypeError} If the input has another type.
 */
export function fixString<T extends string>(value: unknown): T;
/**
 * Keep a string, convert a number to a string or use the default for other types.
 *
 * @throws {TypeError} If the default is empty or contains only whitespace.
 */
export function fixString<T extends string>(value: unknown, defaultValue: T): T;
/** @throws {TypeError} If the default is blank or the value cannot be repaired. */
export function fixString<T extends string>(
   value: unknown,
   defaultValue?: T,
): T {
   if (typeof defaultValue === 'string' && !defaultValue.trim()) {
      throw new TypeError(`Default string cannot be empty`);
   }
   switch (typeof value) {
      case 'string':
         return value as T;
      case 'number':
         return value.toString() as T;
      case 'boolean':
         if (typeof defaultValue === 'string') {
            return defaultValue;
         }
         throw new TypeError('Could not evaluate string value from boolean');
      default:
         if (typeof defaultValue === 'string') {
            return defaultValue;
         }
         throw new TypeError(`Could not determine type of value ${value}`);
   }
}

/**
 * Fix string array value by interpreting unknown value as string array or return default value.
 *
 * @throws {TypeError} If an element is processed and the default is empty or whitespace.
 */
export function fixStringAry(value: unknown[], defaultValue: string): string[] {
   return value.map((v) => fixString(v, defaultValue));
}

/**
 * Fix vector value by interpreting unknown value as vector or return default value.
 *
 * @throws {TypeError} If the input is an array and any default component is non-finite.
 */
export function fixVector2(value: unknown, defaultValue: Vector2): Vector2 {
   return Array.isArray(value)
      ? [
         fixFloat(value.at(0), defaultValue[0]),
         fixFloat(value.at(1), defaultValue[1]),
      ]
      : defaultValue;
}

/**
 * Fix vector value by interpreting unknown value as vector or return default value.
 *
 * @throws {TypeError} If the input is an array and any default component is non-finite.
 */
export function fixVector3(value: unknown, defaultValue: Vector3): Vector3 {
   return Array.isArray(value)
      ? [
         fixFloat(value.at(0), defaultValue[0]),
         fixFloat(value.at(1), defaultValue[1]),
         fixFloat(value.at(2), defaultValue[2]),
      ]
      : defaultValue;
}

/**
 * Fix vector value by interpreting unknown value as vector or return default value.
 *
 * @throws {TypeError} If the input is an array and any default component is non-finite.
 */
export function fixVector4(value: unknown, defaultValue: Vector4): Vector4 {
   return Array.isArray(value)
      ? [
         fixFloat(value.at(0), defaultValue[0]),
         fixFloat(value.at(1), defaultValue[1]),
         fixFloat(value.at(2), defaultValue[2]),
         fixFloat(value.at(3), defaultValue[3]),
      ]
      : defaultValue;
}

/**
 * Fix color value by interpreting unknown value as color or return default value.
 *
 * @throws {TypeError} If the input is an array and any default channel is non-finite.
 */
export function fixColor(value: unknown, defaultValue: ColorArray): ColorArray {
   return Array.isArray(value)
      ? [
         fixFloat(value.at(0), defaultValue[0]),
         fixFloat(value.at(1), defaultValue[1]),
         fixFloat(value.at(2), defaultValue[2]),
         fixFloat(value.at(3), defaultValue.at(3) ?? 1),
      ]
      : defaultValue;
}

const easingsByName = /* @__PURE__ */ new Map(
   /* @__PURE__ */ (Object.keys(EasingsFn) as Easings[]).map((name) => [name.toLowerCase(), name]),
);

// Base references and operands can supply multiple components in one slot.
function hasPointModifier(point: unknown[]): boolean {
   return point.some((field) =>
      Array.isArray(field) || (typeof field === 'string' && field.startsWith('base'))
   );
}

function fixPointOptions(
   source: unknown[],
   point: unknown[],
   flag: 'splineCatmullRom' | 'lerpHSV',
) {
   let hasEasing = false;
   for (let i = point.length; i < source.length; i++) {
      const option = source[i];
      if (typeof option !== 'string') continue;
      if (option === flag) {
         if (!point.includes(flag)) point.push(flag);
      } else if (!hasEasing) {
         const easing = easingsByName.get(option.toLowerCase());
         if (easing) {
            point.push(easing);
            hasEasing = true;
         }
      }
   }
}

/**
 * Fix float point definition value by interpreting unknown value as float point definition or return default value.
 *
 * @throws {TypeError} If a numeric value is processed with a non-finite default.
 */
export function fixPointDefinition1Base(
   value: unknown,
   defaultValue: number,
): PointDefinition1Base[] {
   if (!Array.isArray(value)) return [];
   if (typeof value.at(0) === 'string') {
      const result = new Array<unknown>(value.length);
      for (let i = 0, length = result.length; i < length; i++) {
         if (!(i in value)) continue;
         const elm = value[i];
         if (i === 0) {
            result[i] = elm as BaseModifier;
         } else if (Array.isArray(elm)) {
            result[i] = elm.map((x) => {
               if (typeof x === 'string') return x;
               return fixFloat(x, defaultValue);
            }) as PointDefinition1Base;
         } else {
            result[i] = elm as PointDefinition1Base;
         }
      }
      return result as PointDefinition1Base[];
   }

   const result = [] as PointDefinition1Base[];
   for (let i = 0, length = value.length; i < length; i++) {
      if (!(i in value)) continue;
      const elm = value[i];
      if (Array.isArray(elm)) result.push(elm as PointDefinition1Base);
   }
   for (let i = 0, length = result.length; i < length; i++) {
      const elm = result[i] as unknown[];
      if (hasPointModifier(elm)) continue;
      const temp = [
         fixFloat(elm.at(0), defaultValue),
         fixFloat(elm.at(1), 1, 0, 1),
      ] as Exclude<PointDefinition1Base, string>;
      fixPointOptions(elm, temp, 'splineCatmullRom');
      result[i] = temp as PointDefinition1Base;
   }
   return result;
}

/**
 * Fix vector point definition value by interpreting unknown value as vector point definition or return default value.
 *
 * @throws {TypeError} If a component is processed with a non-finite default or a
 * modifier operand has an invalid numeric value beyond the default vector's length.
 */
export function fixPointDefinition3Base(
   value: unknown,
   defaultValue: Vector3,
): PointDefinition3Base[] {
   if (!Array.isArray(value)) return [];
   if (typeof value.at(0) === 'string') {
      const result = new Array<unknown>(value.length);
      for (let i = 0, length = result.length; i < length; i++) {
         if (!(i in value)) continue;
         const elm = value[i];
         if (i === 0) {
            result[i] = elm as BaseModifier;
         } else if (Array.isArray(elm)) {
            result[i] = elm.map((x, j) => {
               if (typeof x === 'string') return x;
               return fixFloat(x, defaultValue[j]);
            }) as PointDefinition3Base;
         } else {
            result[i] = elm as PointDefinition3Base;
         }
      }
      return result as PointDefinition3Base[];
   }

   const result = [] as PointDefinition3Base[];
   for (let i = 0, length = value.length; i < length; i++) {
      if (!(i in value)) continue;
      const elm = value[i];
      if (Array.isArray(elm)) result.push(elm as PointDefinition3Base);
   }
   for (let i = 0, length = result.length; i < length; i++) {
      const elm = result[i] as unknown[];
      if (hasPointModifier(elm)) continue;
      const temp = [
         fixFloat(elm.at(0), defaultValue[0]),
         fixFloat(elm.at(1), defaultValue[1]),
         fixFloat(elm.at(2), defaultValue[2]),
         fixFloat(elm.at(3), 1, 0, 1),
      ] as Exclude<PointDefinition3Base, string>;
      fixPointOptions(elm, temp, 'splineCatmullRom');
      result[i] = temp as PointDefinition3Base;
   }
   return result;
}

/**
 * Fix vector point definition value by interpreting unknown value as vector point definition or return default value.
 *
 * @throws {TypeError} If a component is processed with a non-finite default or a
 * modifier operand has an invalid numeric value beyond the default vector's length.
 */
export function fixPointDefinition4Base(
   value: unknown,
   defaultValue: Vector4,
): PointDefinition4Base[] {
   if (!Array.isArray(value)) return [];
   if (typeof value.at(0) === 'string') {
      const result = new Array<unknown>(value.length);
      for (let i = 0, length = result.length; i < length; i++) {
         if (!(i in value)) continue;
         const elm = value[i];
         if (i === 0) {
            result[i] = elm as BaseModifier;
         } else if (Array.isArray(elm)) {
            result[i] = elm.map((x, j) => {
               if (typeof x === 'string') return x;
               return fixFloat(x, defaultValue[j]);
            }) as PointDefinition4Base;
         } else {
            result[i] = elm as PointDefinition4Base;
         }
      }
      return result as PointDefinition4Base[];
   }

   const result = [] as PointDefinition4Base[];
   for (let i = 0, length = value.length; i < length; i++) {
      if (!(i in value)) continue;
      const elm = value[i];
      if (Array.isArray(elm)) result.push(elm as PointDefinition4Base);
   }
   for (let i = 0, length = result.length; i < length; i++) {
      const elm = result[i] as unknown[];
      if (hasPointModifier(elm)) continue;
      const temp = [
         fixFloat(elm.at(0), defaultValue[0]),
         fixFloat(elm.at(1), defaultValue[1]),
         fixFloat(elm.at(2), defaultValue[2]),
         fixFloat(elm.at(3), defaultValue[3]),
         fixFloat(elm.at(4), 1, 0, 1),
      ] as Exclude<PointDefinition4Base, string>;
      fixPointOptions(elm, temp, 'lerpHSV');
      result[i] = temp as PointDefinition4Base;
   }
   return result;
}
