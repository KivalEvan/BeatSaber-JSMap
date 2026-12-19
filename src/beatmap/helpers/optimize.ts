import { getLogger } from '../../logger.ts';
import { stableJsonKey } from '../../utils/misc/json.ts';
import { hasOwn } from '../../utils/misc/_hasOwn.ts';
import { round } from '../../utils/math/helpers.ts';
import type { IOptimizeOptions } from '../mapping/types/optimize.ts';

import {
   customDataIdentifiers,
   customDataNull,
   identifierField,
   type IdentifierFields,
   nullableCoordinates,
   preservesString,
} from './_customDataIdentifiers.ts';

function tag(name: string): string[] {
   return ['helpers', name];
}

/**
 * Remap and deduplicate data in array.
 *
 * @param data The data array to remap and deduplicate.
 * @param keySelector The function that gets the deduplication key for each item.
 * @returns The remapped and deduplicated data and a map of the original index to the new index.
 *
 * @example
 * ```ts
 * import { remapDedupe } from '@kvl/bsmap';
 * const [values, indices] = remapDedupe(['red', 'blue', 'red']);
 * // values: ['red', 'blue']; indices: [0, 1, 0]
 * ```
 *
 * @throws {TypeError} If the default key selector encounters a bigint while serializing a value.
 * @throws {RangeError} If a cycle or deeply nested value exhausts the default selector's call stack.
 */
export function remapDedupe<T>(
   data: T[],
   keySelector: (item: T) => string = stableJsonKey,
): [T[], number[]] {
   if (data.length < 2) {
      return [data.slice(), data.map((_, i) => i)];
   }

   const seen: Map<string, number> = new Map();
   const unique: T[] = [];
   const indexMap: number[] = new Array(data.length);

   for (let oldIndex = 0; oldIndex < data.length; oldIndex++) {
      const item = data[oldIndex];
      const key = keySelector(item);

      let newIndex = seen.get(key);

      if (newIndex === undefined) {
         newIndex = unique.length;
         seen.set(key, newIndex);
         unique.push(item);
      }

      indexMap[oldIndex] = newIndex;
   }

   return [unique, indexMap];
}

/**
 * Delete props with zero values.
 *
 * @param data The data to purge props.
 *
 * @example
 * ```ts
 * import { purgeZeros } from '@kvl/bsmap';
 * const data = { beat: 0, value: 2 };
 * purgeZeros(data); // data is now { value: 2 }
 * ```
 */
// deno-lint-ignore no-explicit-any
export function purgeZeros(data: Record<string, any>) {
   for (const k in data) {
      if (
         (typeof data[k] === 'number' || typeof data[k] === 'boolean') &&
         !data[k]
      ) {
         delete data[k];
      }
   }
}

function isEmptyJsonObject(obj: Record<string, unknown>): boolean {
   for (const key in obj) {
      if (!hasOwn(obj, key)) continue;
      // JSON omits these property values, even when the key is present.
      const type = typeof obj[key];
      if (type !== 'undefined' && type !== 'function' && type !== 'symbol') {
         return false;
      }
   }
   return true;
}

/**
 * Recursively clean plain JSON object data in place.
 *
 * @example
 * ```ts
 * import { deepClean } from '@kvl/bsmap';
 * const data = { label: ' example ' };
 * deepClean(data, 'data', { stringTrim: true }); // data.label is now 'example'
 * ```
 *
 * @throws {Error} If `throwNullish` is enabled and a value is null or a nested array contains an
 * undefined entry or a hole.
 */
export function deepClean(
   // deno-lint-ignore no-explicit-any
   obj: { [key: string | number]: any } | any[],
   name: string,
   options: IOptimizeOptions,
) {
   cleanJson(obj, name, options, undefined);
}

/**
 * Schema optimizers know the field, so the diagnostic path need not be inspected.
 *
 * @throws {Error} If `throwNullish` is enabled and an unsupported null, undefined array entry or
 * array hole is encountered.
 */
export function cleanCustomData(
   data: object | undefined,
   name: string,
   options: IOptimizeOptions,
   difficultyVersion?: 2 | 3,
) {
   if (data != null) cleanJson(data, name, options, customDataIdentifiers, difficultyVersion);
}

/**
 * @throws {Error} If `throwNullish` is enabled and an unsupported null, undefined array entry or
 * array hole is encountered.
 */
function cleanJson(
   // deno-lint-ignore no-explicit-any
   obj: { [key: string | number]: any } | any[],
   name: string,
   options: IOptimizeOptions,
   identifiers: IdentifierFields | undefined,
   difficultyVersion?: 2 | 3,
) {
   const logger = getLogger();

   for (const k in obj) {
      const d = obj[k];
      if (typeof d === 'number' && options.floatTrim) {
         obj[k] = round(d, options.floatTrim);
         continue;
      }

      if (typeof d === 'string' && options.stringTrim) {
         if (!preservesString(identifierField(identifiers, obj, k))) obj[k] = d.trim();
         continue;
      }

      if (typeof obj[k] === 'boolean') {
         continue;
      }

      if (d === null) {
         const action = customDataNull(identifiers, k, difficultyVersion);
         if (action === 'preserve') continue;
         if (action === 'omit') {
            delete obj[k];
            continue;
         }
         if (options.throwNullish) {
            throw new Error(`null value found in object key ${name}.${k}.}`);
         } else {
            if (Array.isArray(obj)) {
               logger?.tError(
                  tag('deepClean'),
                  `null value found in array ${name}[${k}], defaulting to 0...`,
               );
               obj[k] = 0;
            } else {
               logger?.tError(
                  tag('deepClean'),
                  `null value found in object key ${name}.${k}, deleting...`,
               );
               delete obj[k];
            }
         }
         continue;
      }

      // recursion stuff
      if (typeof d === 'object') {
         const field = identifierField(identifiers, obj, k);
         const isArray = Array.isArray(d);
         // includes also detects sparse holes. Allocate only when filtering is needed.
         if (isArray && d.includes(undefined)) {
            if (field === nullableCoordinates) {
               // JSON uses null for a skipped axis, so later axes retain their positions.
               for (let i = 0; i < d.length; i++) {
                  if (d[i] === undefined) d[i] = null;
               }
            } else if (options.throwNullish) {
               throw new Error(
                  `undefined found in array key ${name}.${k}.}`,
               );
            } else {
               const newAry = d.filter((e: unknown) => e !== undefined);
               logger?.tError(
                  tag('deepClean'),
                  `undefined found in array key ${name}.${k}, replacing array with no undefined...`,
               );
               obj[k] = newAry;
            }
         }
         // Preserve cleanup of the original array after replacing the parent's reference.
         cleanJson(
            // deno-lint-ignore ban-types
            d as {},
            Array.isArray(obj) ? `${name}[${k}]` : `${name}.${k}`,
            options,
            field === true || (!isArray && field === nullableCoordinates) ? undefined : field,
            difficultyVersion,
         );

         // remove unnecessary empty array/object property if exist and not part of schema
         if (isArray ? !d.length : isEmptyJsonObject(d)) {
            delete obj[k];
         }
      }
   }
}
