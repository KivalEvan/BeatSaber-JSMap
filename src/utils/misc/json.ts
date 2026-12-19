import type { DeepWritable, Writable } from '../../types/utils.ts';
import { setJsonProperty } from './_jsonProperty.ts';
import { hasOwn } from './_hasOwn.ts';

/**
 * @throws {TypeError} If a traversed value is a bigint.
 * @throws {RangeError} If serialization exceeds the call stack, as with circular input.
 *
 * @example
 * ```ts
 * import { stableJsonKey } from '@kvl/bsmap/utils/misc';
 *
 * stableJsonKey({ b: 2, a: 1 }); // '{"a":1,"b":2}'
 * ```
 */
// deno-lint-ignore no-explicit-any
export function stableJsonKey(value: any): string {
   if (value === null || typeof value !== 'object') {
      return JSON.stringify(value);
   }

   if (Array.isArray(value)) {
      let result = '[';
      for (let i = 0; i < value.length; i++) {
         if (i > 0) result += ',';
         result += stableJsonKey(value[i]);
      }
      return result + ']';
   }

   const keys = Object.keys(value).sort();
   let result = '{';
   for (let i = 0; i < keys.length; i++) {
      const key = keys[i];
      if (i > 0) result += ',';
      result += JSON.stringify(key);
      result += ':';
      result += stableJsonKey(value[key]);
   }

   return result + '}';
}

/**
 * @throws {RangeError} If recursive comparison exceeds the call stack, as with
 * distinct cyclic objects that require comparison of their circular references.
 *
 * @example
 * ```ts
 * import { deepEqual } from '@kvl/bsmap/utils/misc';
 *
 * deepEqual({ a: [1, 2] }, { a: [1, 2] }); // true
 * ```
 */
// deno-lint-ignore no-explicit-any
export function deepEqual(a: any, b: any): boolean {
   if (a === b) return true;

   if (
      a === null ||
      b === null ||
      typeof a !== 'object' ||
      typeof b !== 'object'
   ) {
      return false;
   }

   const isArray = Array.isArray(a);

   if (isArray !== Array.isArray(b)) {
      return false;
   }

   if (isArray) {
      const length = a.length;

      if (length !== b.length) return false;

      for (let i = 0; i < length; i++) {
         if (!deepEqual(a[i], b[i])) return false;
      }

      return true;
   }

   const keys = Object.keys(a);

   if (keys.length !== Object.keys(b).length) {
      return false;
   }

   for (let i = 0; i < keys.length; i++) {
      const key = keys[i];

      if (!(key in b)) {
         return false;
      }

      if (!deepEqual(a[key], b[key])) {
         return false;
      }
   }

   return true;
}

/**
 * Fast and simple copy for flat object like `{ name: 'hello' }`, `[0, 1, 2]` or any other primitives.
 *
 * **WARNING:** Avoid using if contain nested object.
 *
 * @example
 * ```ts
 * import { shallowCopy } from '@kvl/bsmap/utils/misc';
 *
 * const original = { color: [1, 0, 0] };
 * const copy = shallowCopy(original);
 * copy.color[0] = 0; // also changes original.color
 * ```
 */
export function shallowCopy<T>(object: T): T;
export function shallowCopy<T>(object: T, omitReadonly: true): Writable<T>;
export function shallowCopy<T>(object: T, omitReadonly: boolean): T;
export function shallowCopy<T>(object: T) {
   if (object === null || object === undefined || typeof object !== 'object') {
      return object;
   }
   if (Array.isArray(object)) return [...object] as T;
   return { ...object };
}

/**
 * Recursive copy, used for nested object.
 *
 * Works best with only primitive object. Use `structuredClone()` for more complicated objects, or `clone()` or similar object method if available.
 *
 * @throws {RangeError} If copying exceeds the call stack, as with circular input.
 *
 * @example
 * ```ts
 * import { deepCopy } from '@kvl/bsmap/utils/misc';
 *
 * const original = { notes: [1, 2] };
 * const copy = deepCopy(original);
 * copy.notes.push(3); // original.notes is still [1, 2]
 * ```
 */
export function deepCopy<T>(object: T): T;
/** @throws {RangeError} If copying exceeds the call stack, as with circular input. */
export function deepCopy<T>(object: T, omitReadonly: true): DeepWritable<T>;
/** @throws {RangeError} If copying exceeds the call stack, as with circular input. */
export function deepCopy<T>(object: T, omitReadonly: boolean): T;
export function deepCopy<T>(object: T) {
   if (object === null || object === undefined || typeof object !== 'object') {
      return object;
   }
   // deno-lint-ignore no-explicit-any
   const newObj: any = Array.isArray(object) ? new Array(object.length) : {};
   if (Array.isArray(object)) {
      for (let i = 0; i < object.length; i++) {
         newObj[i] = deepCopy(object[i]);
      }
      return newObj;
   }
   for (const k in object) {
      setJsonProperty(newObj, k, deepCopy(object[k]));
   }
   return newObj;
}

/**
 * Simple old-fashioned deep copy JSON object or JSON array.
 *
 * Works best with only primitive object. Use `structuredClone()` for more complicated objects, or `clone()` or similar object method if available.
 *
 * **WARNING:** Memory intensive operation especially for very large object.
 *
 * @throws {TypeError} If JSON serialization encounters a bigint or circular reference.
 * @throws {SyntaxError} If JSON serialization returns `undefined`, as with a top-level function.
 *
 * @example
 * ```ts
 * import { jsonCopy } from '@kvl/bsmap/utils/misc';
 *
 * jsonCopy({ notes: [1, 2] }); // { notes: [1, 2] }
 * ```
 */
export function jsonCopy<T>(object: T): T;
/**
 * @throws {TypeError} If JSON serialization encounters a bigint or circular reference.
 * @throws {SyntaxError} If JSON serialization returns `undefined`, as with a top-level function.
 */
export function jsonCopy<T>(object: T, omitReadonly: true): DeepWritable<T>;
/**
 * @throws {TypeError} If JSON serialization encounters a bigint or circular reference.
 * @throws {SyntaxError} If JSON serialization returns `undefined`, as with a top-level function.
 */
export function jsonCopy<T>(object: T, omitReadonly: boolean): T;
export function jsonCopy<T>(object: T): DeepWritable<T> {
   return JSON.parse(JSON.stringify(object));
}

/**
 * Check for a non-null object. Arrays also pass this check.
 *
 * @example
 * ```ts
 * import { isRecord } from '@kvl/bsmap/utils/misc';
 *
 * const customData: unknown = JSON.parse('{"track":"notes"}');
 * if (isRecord(customData)) {
 *    const track = customData.track; // unknown
 * }
 * ```
 */
export function isRecord<T extends Record<string, unknown>>(
   data: unknown,
): data is T {
   return !!data && typeof data === 'object';
}

/**
 * Describe the JSON-compatible type of a value for error messages.
 *
 * @example
 * ```ts
 * import { jsonTypeName } from '@kvl/bsmap/utils/misc';
 *
 * jsonTypeName([]); // 'array'
 * ```
 */
export function jsonTypeName(data: unknown): string {
   return data === null ? 'null' : Array.isArray(data) ? 'array' : typeof data;
}

/**
 * Check if object is empty.
 *
 * @example
 * ```ts
 * import { isEmpty } from '@kvl/bsmap/utils/misc';
 *
 * isEmpty({}); // true
 * ```
 */
export function isEmpty(obj: Record<string, unknown>): boolean {
   for (const key in obj) {
      if (hasOwn(obj, key)) {
         return false;
      }
   }
   return true;
}
