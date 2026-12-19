// deno-lint-ignore-file no-explicit-any
import type { DeepPartial } from '../../../types/utils.ts';
import { resolveIndexed } from '../shared/_lookup.ts';

/**
 * Resolve an object from an index in a v4 data array.
 *
 * Omitting both the array and index yields an empty object. If an array is
 * provided, an omitted index defaults to 0.
 *
 * @param array The data array to look up from.
 * @param index The index to resolve.
 * @param arrayName Name of the array for error reporting.
 * @returns The resolved object.
 * @throws {Error} If the effective index cannot be resolved to a non-nullish
 * element or the supplied data array is invalid.
 */
export function lookupIndexed<T extends Record<string, any>>(
   array: T[] | undefined,
   index: unknown,
   arrayName: string,
): DeepPartial<T> {
   if (array === undefined && index === undefined) {
      return {} as DeepPartial<T>;
   }
   return resolveIndexed<T>(array, index === undefined ? 0 : index, arrayName) as DeepPartial<T>;
}
